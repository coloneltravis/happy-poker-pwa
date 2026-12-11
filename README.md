# Happy Poker

A gentle, turn-based five-card poker-style PWA using virtual play money only.

## Play sequence
1. Start with a virtual wallet of £100.
2. Choose a starting bet (minimum £5, in £5 steps).
3. Press Deal Cards.
4. Touch each card in order to reveal it.
5. After each card, increase or decrease the bet in £5 steps, or leave it unchanged.
6. After the fifth card, the hand is evaluated and the reward is credited to the wallet.
7. Wallet balance is saved in browser local storage for future games on this device.

The stake is reserved when the hand begins. Increasing the bet reserves more; decreasing it returns the difference. The full reward is then added to the wallet. High Card returns 1× the final bet, so the player does not lose their stake. If the wallet is below £5 before a new hand, £100 of play money is automatically added.

## Reward multipliers
High card 1×; One pair 2×; Two pairs 3×; Three of a kind 5×; Straight 7×; Flush 8×; Full house 10×; Four of a kind 15×; Straight flush 20×.
These are friendly entertainment rewards, not traditional casino odds.

## Run locally
Node.js 18 or later: `npm start`, then visit http://localhost:8080.

## Docker / Podman
`docker build -t happy-poker .`
`docker run --rm -p 8080:8080 happy-poker`
Replace docker with podman if preferred.

## Google Cloud Run
`gcloud builds submit --tag REGION-docker.pkg.dev/PROJECT_ID/REPOSITORY/happy-poker:1.0.0`
`gcloud run deploy happy-poker --image REGION-docker.pkg.dev/PROJECT_ID/REPOSITORY/happy-poker:1.0.0 --region REGION --platform managed`
Choose authentication/access controls appropriate to your environment.

## Care-friendly notes
Large touch targets, simple instructions, sequential reveals, no timer, no flashing effects, no real-money functionality. Try the game with the intended player and adjust pace/support as appropriate. Wallet is stored in local browser storage; clearing site data or switching devices may reset it.
