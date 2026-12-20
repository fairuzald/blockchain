#!/bin/sh
# Helper script to display deployed contract addresses

DEPLOYMENTS_DIR="/app/deployments"

if [ ! -d "$DEPLOYMENTS_DIR" ] || [ -z "$(ls -A $DEPLOYMENTS_DIR 2>/dev/null)" ]; then
    echo "❌ No contracts deployed yet. Run deployment first."
    exit 1
fi

# Get the most recent deployment file
LATEST_FILE=$(ls -t $DEPLOYMENTS_DIR/deployment-*.json 2>/dev/null | head -n 1)

if [ -z "$LATEST_FILE" ]; then
    echo "❌ No deployment files found."
    exit 1
fi

echo "📋 Latest Deployed Contract Addresses:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cat "$LATEST_FILE"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 To use these addresses:"
echo "   1. Copy the contract addresses above"
echo "   2. Update your backend/.env file"
echo "   3. Restart the backend service"
