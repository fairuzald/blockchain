pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./EventManagement.sol";
import "./Errors.sol";

contract EventTicket is ERC721, AccessControl, ReentrancyGuard, Pausable {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    EventManagement public immutable eventManagement;

    struct TicketData {
        uint256 eventId;
        uint256 tierId;
        string seat;
        bool isUsed;
    }

    uint256 private _tokenIdCounter;

    mapping(uint256 => TicketData) public tickets;
    mapping(uint256 => uint256) public listingPrices;
    mapping(uint256 => bool) public refundClaimed;
    mapping(uint256 => string) public metadataHashes;

    uint256 public constant MAX_TICKETS_PER_PURCHASE = 10;

    event TicketMinted(
        uint256 indexed tokenId,
        uint256 indexed eventId,
        uint256 indexed tierId,
        string seat,
        address buyer,
        uint256 price
    );
    event TicketVerified(
        uint256 indexed tokenId,
        uint256 indexed eventId,
        address indexed venue,
        uint256 timestamp
    );
    event TicketListed(uint256 indexed tokenId, address indexed seller, uint256 price);
    event TicketResold(
        uint256 indexed tokenId,
        address indexed seller,
        address indexed buyer,
        uint256 price
    );
    event ListingCancelled(uint256 indexed tokenId);
    event RefundClaimed(uint256 indexed tokenId, address indexed owner, uint256 amount);

    constructor(address _eventManagement) ERC721("Event Ticket", "TICKET") {
        require(_eventManagement != address(0), "Invalid event management address");

        eventManagement = EventManagement(_eventManagement);

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    function purchaseTickets(uint256 eventId, uint256 tierId, uint256 quantity)
        external
        payable
        whenNotPaused
        nonReentrant
        returns (uint256[] memory tokenIds, string[] memory assignedSeats)
    {
        if (quantity == 0 || quantity > MAX_TICKETS_PER_PURCHASE) revert InvalidQuantity();

        EventManagement.Event memory evt = eventManagement.getEvent(eventId);
        EventManagement.TierView memory tier = eventManagement.getTier(eventId, tierId);

        if (!evt.isActive || evt.isCancelled) revert EventNotActive();
        if (evt.eventStartDate <= block.timestamp) revert EventNotActive();
        if (tier.sold + quantity > tier.capacity) revert CapacityExceeded();

        uint256 totalPrice = tier.price * quantity;
        if (msg.value != totalPrice) revert InsufficientPayment();

        tokenIds = new uint256[](quantity);
        assignedSeats = new string[](quantity);

        for (uint256 i = 0; i < quantity; i++) {
            uint256 tokenId = _tokenIdCounter++;

            string memory seat = "";

            if (tier.tierType == EventManagement.TierType.SEATED) {
                // Calculate seat based on current sold count (sequential assignment)
                uint256 seatIndex = tier.sold + i;
                seat = _calculateSeatFromIndex(seatIndex);
            }

            _safeMint(msg.sender, tokenId);

            tickets[tokenId] = TicketData({
                eventId: eventId,
                tierId: tierId,
                seat: seat,
                isUsed: false
            });

            tokenIds[i] = tokenId;
            assignedSeats[i] = seat;

            emit TicketMinted(tokenId, eventId, tierId, seat, msg.sender, tier.price);
        }

        eventManagement.incrementSoldTickets(eventId, tierId, quantity);
        eventManagement.addFunds{value: msg.value}(eventId);

        return (tokenIds, assignedSeats);
    }

    function listTicketForResale(uint256 tokenId, uint256 price) external {
        if (ownerOf(tokenId) != msg.sender) revert NotTicketOwner();

        TicketData memory ticket = tickets[tokenId];
        if (ticket.isUsed) revert TicketUsed();

        EventManagement.TierView memory tier =
            eventManagement.getTier(ticket.eventId, ticket.tierId);

        if (price != tier.price) revert PriceMustMatchOriginal();

        listingPrices[tokenId] = price;

        emit TicketListed(tokenId, msg.sender, price);
    }

    function buyResaleTicket(uint256 tokenId)
        external
        payable
        whenNotPaused
        nonReentrant
    {
        uint256 price = listingPrices[tokenId];
        if (price == 0) revert NotListed();
        if (msg.value != price) revert InsufficientPayment();

        address seller = ownerOf(tokenId);

        _transfer(seller, msg.sender, tokenId);

        delete listingPrices[tokenId];

        (bool success,) = payable(seller).call{value: msg.value}("");
        require(success, "Transfer failed");

        emit TicketResold(tokenId, seller, msg.sender, msg.value);
    }

    function cancelListing(uint256 tokenId) external {
        if (ownerOf(tokenId) != msg.sender) revert NotTicketOwner();

        delete listingPrices[tokenId];

        emit ListingCancelled(tokenId);
    }

    function claimRefund(uint256 tokenId) external nonReentrant {
        if (ownerOf(tokenId) != msg.sender) revert NotTicketOwner();

        TicketData memory ticket = tickets[tokenId];
        EventManagement.Event memory evt = eventManagement.getEvent(ticket.eventId);

        if (!evt.isCancelled) revert EventNotCancelled();
        if (refundClaimed[tokenId]) revert RefundAlreadyClaimed();

        refundClaimed[tokenId] = true;

        EventManagement.TierView memory tier =
            eventManagement.getTier(ticket.eventId, ticket.tierId);

        _burn(tokenId);

        (bool success,) = payable(msg.sender).call{value: tier.price}("");
        require(success, "Refund transfer failed");

        emit RefundClaimed(tokenId, msg.sender, tier.price);
    }

    function markAsUsed(uint256 tokenId, uint256 eventId) external {
        TicketData storage ticket = tickets[tokenId];

        if (!eventManagement.isAuthorizedVenueStaff(eventId, msg.sender)) {
            revert Unauthorized();
        }
        if (ticket.isUsed) revert TicketAlreadyUsed();
        if (ticket.eventId != eventId) revert IncorrectEvent();

        ticket.isUsed = true;

        emit TicketVerified(tokenId, eventId, msg.sender, block.timestamp);
    }

    function getTicketDetails(uint256 tokenId)
        external
        view
        returns (uint256 eventId, uint256 tierId, string memory seat, address owner, bool isUsed)
    {
        TicketData memory ticket = tickets[tokenId];
        return (ticket.eventId, ticket.tierId, ticket.seat, ownerOf(tokenId), ticket.isUsed);
    }

    function setMetadataHash(uint256 tokenId, string memory metadataHash)
        external
        onlyRole(ADMIN_ROLE)
    {
        metadataHashes[tokenId] = metadataHash;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);

        string memory metadataHash = metadataHashes[tokenId];
        if (bytes(metadataHash).length == 0) {
            return "";
        }

        return string(abi.encodePacked("ipfs://", metadataHash));
    }

    function _calculateSeatFromIndex(uint256 seatIndex) internal pure returns (string memory) {
        uint256 SEATS_PER_ROW = 20;
        uint256 rowIndex = seatIndex / SEATS_PER_ROW;
        uint256 seatNumber = (seatIndex % SEATS_PER_ROW) + 1;

        // Convert row index to letters: 0=A, 1=B, ..., 25=Z, 26=AA, 27=AB, etc.
        bytes memory rowLabel = "";
        uint256 tempRowIndex = rowIndex;

        // Build row label from right to left
        while (true) {
            rowLabel = abi.encodePacked(bytes1(uint8(65 + (tempRowIndex % 26))), rowLabel);
            if (tempRowIndex < 26) break;
            tempRowIndex = (tempRowIndex / 26) - 1;
        }

        // Convert seat number to string
        bytes memory seatNumberStr = _uintToString(seatNumber);

        return string(abi.encodePacked(rowLabel, seatNumberStr));
    }

    function _uintToString(uint256 value) internal pure returns (bytes memory) {
        if (value == 0) {
            return "0";
        }

        uint256 temp = value;
        uint256 digits;

        while (temp != 0) {
            digits++;
            temp /= 10;
        }

        bytes memory buffer = new bytes(digits);

        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }

        return buffer;
    }

    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
