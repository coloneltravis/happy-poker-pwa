const START = 100, MIN = 5, STEP = 5, KEY = "happy-poker-wallet-v1";
const SUITS = [{name: "Hearts", symbol: "♥", red: true}, {name: "Diamonds", symbol: "♦", red: true}, {
    name: "Clubs",
    symbol: "♣",
    red: false
}, {name: "Spades", symbol: "♠", red: false}];
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(v => ({
    value: v,
    label: v < 11 ? String(v) : ({11: "J", 12: "Q", 13: "K", 14: "A"}[v])
}));
const PAYOUT = {
    "High card": 1,
    "One pair": 2,
    "Two pairs": 3,
    "Three of a kind": 5,
    "Straight": 7,
    "Flush": 8,
    "Full house": 10,
    "Four of a kind": 15,
    "Straight flush": 20
};
const $ = id => document.getElementById(id), walletEl = $("wallet"), betEl = $("bet"),
    cards = [...document.querySelectorAll(".playing-card")];

function load() {
    try {
        let x = JSON.parse(localStorage.getItem(KEY));
        if (x && Number.isFinite(x.wallet) && x.wallet >= 0) return {wallet: Math.floor(x.wallet), hands: x.hands || 0}
    } catch {
    }
    return {wallet: START, hands: 0}
}

let state = load(), bet = Math.min(10, state.wallet), phase = "ready", hand = [], revealed = 0;

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
    }
}

function cash(n) {
    return "£" + n.toLocaleString("en-GB")
}

function update() {
    walletEl.textContent = cash(state.wallet);
    betEl.textContent = cash(bet);
    $("lessButton").disabled = bet <= MIN || phase === "finished";
    $("moreButton").disabled = phase === "finished" || bet + STEP > state.wallet + bet;
    $("dealButton").disabled = phase !== "ready" || bet < MIN || bet > state.wallet;
    $("betHelp").textContent = phase === "revealing" ? "Change your bet after this card, or leave it as it is." : "Choose a starting bet. You can change it after each card."
}

function message(icon, text) {
    $("outcome").replaceChildren();
    let s = document.createElement("span"), b = document.createElement("b");
    s.textContent = icon;
    b.textContent = text;
    $("outcome").append(s, b)
}

function shuffledDeck() {
    let d = SUITS.flatMap(s => RANKS.map(r => ({...r, ...s})));
    for (let i = d.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [d[i], d[j]] = [d[j], d[i]]
    }
    return d
}

function resetCards() {
    cards.forEach((b, i) => {
        b.className = "playing-card face-down";
        b.replaceChildren();
        let q = document.createElement("span"), n = document.createElement("span");
        q.className = "back";
        q.textContent = "?";
        n.className = "number";
        n.textContent = i + 1;
        b.append(q, n);
        b.disabled = true;
        b.setAttribute("aria-label", `Card ${i + 1}, not revealed`)
    });
    revealed = 0;
    progress()
}

function progress() {
    $("progressText").textContent = `${revealed} of 5 cards revealed`;
    $("progressBar").style.width = (revealed * 20) + "%"
}

function revealView(button, c, i) {
    button.className = "playing-card revealed" + (c.red ? "" : " black");
    button.replaceChildren();
    let corner = document.createElement("span"), rank = document.createElement("span"),
        suit = document.createElement("span"), center = document.createElement("span");
    corner.className = "corner";
    rank.textContent = c.label;
    suit.textContent = c.symbol;
    corner.append(rank, suit);
    center.className = "center-suit";
    center.textContent = c.symbol;
    button.append(corner, center);
    button.disabled = true;
    button.setAttribute("aria-label", `Card ${i + 1}: ${c.label} of ${c.name}`)
}

function rankHand(cs) {
    let vals = cs.map(c => c.value).sort((a, b) => a - b), counts = {};
    vals.forEach(v => counts[v] = (counts[v] || 0) + 1);
    let groups = Object.values(counts).sort((a, b) => b - a), flush = cs.every(c => c.name === cs[0].name),
        straight = vals.every((v, i) => !i || v === vals[i - 1] + 1);
    if (!straight && vals.join(",") === "2,3,4,5,14") straight = true;
    if (flush && straight) return "Straight flush";
    if (groups[0] === 4) return "Four of a kind";
    if (groups[0] === 3 && groups[1] === 2) return "Full house";
    if (flush) return "Flush";
    if (straight) return "Straight";
    if (groups[0] === 3) return "Three of a kind";
    if (groups[0] === 2 && groups[1] === 2) return "Two pairs";
    if (groups[0] === 2) return "One pair";
    return "High card"
}

function partial(cs) {
    let counts = {};
    cs.forEach(c => counts[c.value] = (counts[c.value] || 0) + 1);
    let g = Object.values(counts);
    if (g.includes(3)) return "Three matching cards so far. Nice!";
    if (g.filter(n => n === 2).length >= 2) return "Two pairs so far. Lovely!";
    if (g.includes(2)) return "A matching pair so far. Good work!";
    return `${cs.length} cards revealed. Take your time.`
}

function deal() {
    if (phase !== "ready" || bet < MIN || bet > state.wallet) return;
    state.wallet -= bet;
    save();
    hand = shuffledDeck().slice(0, 5);
    phase = "revealing";
    resetCards();
    cards.forEach(b => b.disabled = false);
    $("dealButton").hidden = true;
    $("nextButton").hidden = true;
    $("heading").textContent = "Reveal your cards";
    $("instruction").textContent = "Touch card 1 to turn it over. You can change your bet after each card.";
    message("🂠", "Your cards are ready. Reveal them one at a time.");
    update()
}

function changeBet(delta) {
    if (phase === "finished") return;
    let next = bet + delta;
    if (next < MIN) return;
    let extra = next - bet;
    if (extra > state.wallet) return;
    if (extra > 0) state.wallet -= extra; else state.wallet += -extra;
    bet = next;
    save();
    update();
    if (phase === "revealing") message("💷", `Your bet is now ${cash(bet)}. You can change it again after the next card.`)
}

function reveal(i) {
    if (phase !== "revealing" || i !== revealed) return;
    revealView(cards[i], hand[i], i);
    revealed++;
    progress();
    if (revealed === 5) {
        finish();
        return
    }
    $("instruction").textContent = `Card ${revealed} revealed. Touch card ${revealed + 1} when you are ready.`;
    message("✨", partial(hand.slice(0, revealed)));
    update()
}

function finish() {
    phase = "finished";
    let rank = rankHand(hand), mult = PAYOUT[rank], reward = bet * mult;
    state.wallet += reward;
    state.hands++;
    save();
    $("heading").textContent = "What a hand!";
    $("instruction").textContent = `${rank}! Your reward has been added to your wallet.`;
    message("🏆", `${rank} — ${mult}× reward. ${cash(reward)} added to your wallet!`);
    $("dealButton").hidden = true;
    $("nextButton").hidden = false;
    cards.forEach(b => b.disabled = true);
    update();
    $("betHelp").textContent = "Your reward is ready for your next game.";
    $("nextButton").focus()
}

function next() {
    phase = "ready";
    bet = Math.max(Math.min(MIN, state.wallet), Math.min(bet, state.wallet));
    if (state.wallet < MIN) {
        state.wallet += START;
        message("🎁", "A fresh £100 of play money has been added so you can keep playing.");
        save()
    } else message("🍀", "Your reward is in your wallet. Ready for another hand?");
    $("heading").textContent = "Ready for another hand?";
    $("instruction").textContent = "Choose your bet, then deal the cards.";
    resetCards();
    $("dealButton").hidden = false;
    $("nextButton").hidden = true;
    update()
}

cards.forEach((b, i) => b.addEventListener("click", () => reveal(i)));
$("lessButton").addEventListener("click", () => changeBet(-STEP));
$("moreButton").addEventListener("click", () => changeBet(STEP));
$("dealButton").addEventListener("click", deal);
$("nextButton").addEventListener("click", next);
const dlg = $("helpDialog");
$("helpButton").addEventListener("click", () => dlg.showModal());
$("closeHelp").addEventListener("click", () => dlg.close());
$("gotIt").addEventListener("click", () => dlg.close());
$("resetButton").addEventListener("click", () => {
    if (!confirm("Reset the virtual wallet to £100? Saved wallet progress will be cleared.")) return;
    state = {wallet: START, hands: 0};
    bet = 10;
    phase = "ready";
    save();
    resetCards();
    $("heading").textContent = "Ready for a hand?";
    $("instruction").textContent = "Choose your starting bet, then deal the cards.";
    $("dealButton").hidden = false;
    $("nextButton").hidden = true;
    message("🍀", "Your wallet has been reset to £100. Enjoy your game!");
    update()
});
update();
resetCards();
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {
}));