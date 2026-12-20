pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./PriceOracle.sol";
import "./Errors.sol";

contract EventManagement is AccessControl, ReentrancyGuard, Pausable {
    bytes32 public constant ORGANIZER_ROLE = keccak256("ORGANIZER_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    enum TierType {
        STANDING,
        SEATED
    }

    struct Tier {
        string name;
        TierType tierType;
        uint256 price;
        uint256 capacity;
        uint256 sold;
    }

    struct Event {
        uint256 eventId;
        address organizer;
        string venueHash;
        uint256 eventStartDate;
        uint256 eventEndDate;
        uint256 totalCapacity;
        uint256 totalSold;
        uint256 tierCount;
        bool isActive;
        bool isCancelled;
        uint256 accumulatedFunds;
    }

    struct TierInput {
        string name;
        TierType tierType;
        uint256 price;
        uint256 capacity;
    }

    struct OracleData {
        uint256 taxRate;
        string region;
        uint256 timestamp;
        bytes signature;
    }

    struct TierView {
        string name;
        TierType tierType;
        uint256 price;
        uint256 capacity;
        uint256 sold;
    }

    PriceOracle public immutable priceOracle;
    address public ticketContract;

    uint256 private eventCounter;
    mapping(uint256 => Event) private events;
    mapping(uint256 => mapping(uint256 => Tier)) private eventTiers;
    mapping(uint256 => bytes32) public venueAccessCodes;
    mapping(uint256 => mapping(address => bool)) public eventVenueStaff;

    uint256 public constant WITHDRAWAL_GRACE_PERIOD = 24 hours;

    event EventCreated(
        uint256 indexed eventId,
        address indexed organizer,
        uint256 totalCapacity,
        uint256 tierCount
    );
    event EventCancelled(uint256 indexed eventId, address indexed organizer);
    event VenueAccessCodeSet(uint256 indexed eventId);
    event VenueStaffAuthorized(uint256 indexed eventId, address indexed staff);
    event FundsWithdrawn(uint256 indexed eventId, address indexed organizer, uint256 amount);

    modifier onlyEventOrganizer(uint256 eventId) {
        if (events[eventId].organizer != msg.sender) revert Unauthorized();
        _;
    }

    modifier onlyTicketContract() {
        if (msg.sender != ticketContract) revert Unauthorized();
        _;
    }

    constructor(address _priceOracle) {
        require(_priceOracle != address(0), "Invalid oracle address");

        priceOracle = PriceOracle(_priceOracle);

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(ORGANIZER_ROLE, msg.sender);
    }

    function setTicketContract(address _ticketContract) external onlyRole(ADMIN_ROLE) {
        require(_ticketContract != address(0), "Invalid ticket contract");
        ticketContract = _ticketContract;
    }

    function createEvent(
        string memory venueHash,
        uint256 eventStartDate,
        uint256 eventEndDate,
        TierInput[] memory tierInputs,
        OracleData memory oracleData
    ) external whenNotPaused onlyRole(ORGANIZER_ROLE) returns (uint256) {
        if (eventStartDate <= block.timestamp) revert EventDateMustBeInFuture();
        if (eventEndDate <= eventStartDate) revert InvalidEventDates();
        if (tierInputs.length == 0) revert InvalidTierConfiguration();

        if (!priceOracle.verifyTaxData(
            oracleData.taxRate,
            oracleData.region,
            oracleData.timestamp,
            oracleData.signature
        )) revert InvalidOracleData();

        uint256 eventId = eventCounter++;
        Event storage evt = events[eventId];

        evt.eventId = eventId;
        evt.organizer = msg.sender;
        evt.venueHash = venueHash;
        evt.eventStartDate = eventStartDate;
        evt.eventEndDate = eventEndDate;
        evt.tierCount = tierInputs.length;
        evt.isActive = true;
        evt.isCancelled = false;

        uint256 totalCap = 0;

        for (uint256 i = 0; i < tierInputs.length; i++) {
            Tier storage tier = eventTiers[eventId][i];
            tier.name = tierInputs[i].name;
            tier.tierType = tierInputs[i].tierType;

            uint256 tierPrice = tierInputs[i].price;
            uint256 taxAmount = (tierPrice * oracleData.taxRate) / 10000;
            tier.price = tierPrice + taxAmount;

            // Both SEATED and STANDING use capacity field
            if (tierInputs[i].capacity == 0) revert InvalidTierConfiguration();
            tier.capacity = tierInputs[i].capacity;

            totalCap += tier.capacity;
        }

        evt.totalCapacity = totalCap;

        emit EventCreated(eventId, msg.sender, totalCap, tierInputs.length);
        return eventId;
    }

    function setVenueAccessCode(uint256 eventId, bytes32 codeHash)
        external
        onlyEventOrganizer(eventId)
    {
        venueAccessCodes[eventId] = codeHash;
        emit VenueAccessCodeSet(eventId);
    }

    function authorizeVenueStaff(uint256 eventId, string memory accessCode) external {
        bytes32 codeHash = keccak256(abi.encodePacked(accessCode));
        if (venueAccessCodes[eventId] != codeHash) revert InvalidAccessCode();

        eventVenueStaff[eventId][msg.sender] = true;
        emit VenueStaffAuthorized(eventId, msg.sender);
    }

    function isAuthorizedVenueStaff(uint256 eventId, address staff)
        external
        view
        returns (bool)
    {
        return eventVenueStaff[eventId][staff];
    }

    function cancelEvent(uint256 eventId)
        external
        onlyEventOrganizer(eventId)
        whenNotPaused
    {
        Event storage evt = events[eventId];
        if (!evt.isActive) revert EventNotActive();

        evt.isActive = false;
        evt.isCancelled = true;

        emit EventCancelled(eventId, msg.sender);
    }

    function withdrawFunds(uint256 eventId)
        external
        nonReentrant
        onlyEventOrganizer(eventId)
    {
        Event storage evt = events[eventId];

        if (block.timestamp <= evt.eventEndDate + WITHDRAWAL_GRACE_PERIOD) {
            revert WithdrawalNotAllowed();
        }
        if (evt.accumulatedFunds == 0) revert NoFundsToWithdraw();

        uint256 amount = evt.accumulatedFunds;
        evt.accumulatedFunds = 0;

        (bool success,) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");

        emit FundsWithdrawn(eventId, msg.sender, amount);
    }

    function addFunds(uint256 eventId) external payable onlyTicketContract {
        events[eventId].accumulatedFunds += msg.value;
    }

    function incrementSoldTickets(uint256 eventId, uint256 tierId, uint256 quantity)
        external
        onlyTicketContract
    {
        eventTiers[eventId][tierId].sold += quantity;
        events[eventId].totalSold += quantity;
    }

    function getEvent(uint256 eventId) external view returns (Event memory) {
        return events[eventId];
    }

    function getTier(uint256 eventId, uint256 tierId)
        external
        view
        returns (TierView memory)
    {
        Tier storage tier = eventTiers[eventId][tierId];
        return TierView({
            name: tier.name,
            tierType: tier.tierType,
            price: tier.price,
            capacity: tier.capacity,
            sold: tier.sold
        });
    }

    function isEventActive(uint256 eventId) external view returns (bool) {
        return events[eventId].isActive && !events[eventId].isCancelled;
    }

    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }
}
