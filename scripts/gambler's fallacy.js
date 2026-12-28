var config = {

    risk: { label: "Risk percentage", value: 4, type: "number" },
    target: { label: "Cashout target", value: 1.5, type: "number" },
    delay: { label: "Entry wait in rounds", value: 6, type: "number" },
    reset: {
        label: "Reset or terminate after drawdown?",
        value: "end",
        type: "radio",
        options: [
            { label: "Streak reset", value: "reset" },
            { label: "Terminate", value: "end" }
        ]
    }

}

function main() {

    var balance = currency.amount;
    var stake = (config.risk.value / 100) * balance;
    var target = config.target.value;
    var delay = config.delay.value;
    var stakes = [];
    var bets = [];
    var streak = 0;
    function counter(x) {
        return Math.floor(Math.log2(100 / x + 1)) - 1;
    }

    game.onBet = function () {

        if (streak >= delay) {
            stakes.push(stake);

            game.bet(stake, target).then(function (payout) {
                if (payout > 1) {
                    balance = currency.amount;
                    stake = (config.risk.value / 100) * currency.amount;
                } else {
                    balance = currency.amount;
                    if (streak < delay + counter(config.risk.value)) { stake *= 2 }
                }

                var record = {
                    "Game ID": game.history[0].gameId,
                    "MG Postion": streak - (delay - 1),
                    "Stake": stakes[0],
                    "Result": payout > 1 ? "Win" : "Loss",
                    "New Bal": balance
                }
                bets.push(record)
                log.info("Bet data: " + JSON.stringify(record));
            })

        }

        if ((game.history[0].crash / 100) < target) {
            streak += 1
        } else {
            streak = 0
        }

        if (config.reset.value === "end") {
            if (streak === delay + counter(config.risk.value) + 2 || stake > balance) {
                log.error("Fire alarm");
                game.stop();
            }
        } else {
            if (streak === delay + counter(config.risk.value) + 2 || stake > balance) {
                log.info("Rough patch, resetting streak...");
                streak = 0;
                stake = (config.stake.value / 100) * balance;
            }
            if (stake <= currency.minAmount) {
                log.error("Fire alarm");
                game.stop();
            }
        }

        if (stake >= currency.maxAmount) {
            log.success("Max win, switch to blue faces");
            game.stop();
        }
    }
}