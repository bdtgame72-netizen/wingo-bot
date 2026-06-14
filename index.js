import http from 'http';

const TELEGRAM_TOKEN = "8790924332:AAEacJ932YtiO0S0REwxSxbV2v4rRsJdIG4";
const CHAT_IDS = ["@pro_predicson", "@BEST_INCOME_NETWRK_99", "@smart_media_bd_official", "@Signal_Master_ARS"]; 

let lastIssueNumber = ""; 
let lastPredicted = ""; 
let currentLevelIndex = 0;
const moneyLevels = [10, 30, 90, 270, 810, 2430];
let introSent = false;

// রেন্ডার সার্ভার সচল রাখার জন্য একটি মিনি পোর্ট সার্ভিস (প্রয়োজনীয়)
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('WinGo Bot is active\n');
}).listen(PORT, () => {
    console.log(`সার্ভার চালু হয়েছে পোর্ট: ${PORT}`);
});

async function sendTelegramMessage(message) {
    for (const chatId of CHAT_IDS) {
        const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
        try {
            await fetch(telegramUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text: message })
            });
            console.log(`সিগন্যাল পাঠানো হয়েছে: ${chatId}`);
        } catch (error) {
            console.error(`ভুল: ${chatId} চ্যানেলে পাঠানো যায়নি।`);
        }
    }
}

function sendIntroMessage() {
    const introMessage = `Signal_Master_ARS:\n` +
                         `দ্রুত লাইভে জয়েন করুন লাইভে এই আই হ্যাক সিগন্যাল শুরু\n\n` +
                         `🗣️. সিগন্যাল চলবে এখন 🚦\n\n` +
                         `⏳ Win Go 30 Seconds ⌛\n\n` +
                         `✅সবাই HGNICE /DK WIN এর মধ্যে চলে যান❤️\n\n` +
                         `➡️উইঙ্গ ৩০ সেকেন্ড ট্রেড সিলেক্ট করেন✅\n\n` +
                         `🔝সবাই 7 স্টেপ মেইনটেইন করে কাজ করবেন।💎`;

    sendTelegramMessage(introMessage);
    introSent = true;
}

async function fetchGameData() {
    const ts = new Date().getTime();
    const rawUrl = `https://draw.ar-lottery01.com/WinGo/WinGo_30S/GetHistoryIssuePage.json?ts=${ts}`;
    
    try {
        const response = await fetch(rawUrl);
        const data = await response.json();
        handleSuccessData(data);
    } catch (error) {
        try {
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(rawUrl)}`;
            const response = await fetch(proxyUrl);
            const proxyData = await response.json();
            const data = JSON.parse(proxyData.contents);
            handleSuccessData(data);
        } catch (err) {
            console.log("ডাটা খোঁজা হচ্ছে...");
        }
    }
}

function handleSuccessData(gameData) {
    if(gameData && gameData.code === 0 && gameData.data.list.length > 0) {
        if (!introSent) {
            sendIntroMessage();
        }

        const latestGame = gameData.data.list[0]; 
        const currentIssue = latestGame.issueNumber;

        if(currentIssue !== lastIssueNumber) {
            lastIssueNumber = currentIssue;
            processSignalAndResult(latestGame);
        }
    }
}

function processSignalAndResult(gameData) {
    const issue = gameData.issueNumber;
    const number = parseInt(gameData.number);
    
    const actualSize = number >= 5 ? "BIG" : "SMALL";
    const actualColor = ([1, 3, 5, 7, 9].includes(number)) ? "GREEN" : "RED";
    
    let resultStatus = "";
    let lastOutcomeText = "";

    if (lastPredicted !== "") {
        let isWin = false;
        if (lastPredicted === "BIG" || lastPredicted === "SMALL") {
            isWin = (lastPredicted === actualSize);
            lastOutcomeText = actualSize;
        } else {
            isWin = (lastPredicted === actualColor);
            lastOutcomeText = actualColor;
        }

        if (isWin) {
            resultStatus = "✅ RESULT: WIN 🥳";
            currentLevelIndex = 0; 
        } else {
            resultStatus = "❌ RESULT: LOSS 🥺";
            currentLevelIndex++; 
            if (currentLevelIndex >= moneyLevels.length) currentLevelIndex = 0; 
        }
    }

    const options = ["BIG", "SMALL", "RED", "GREEN"];
    const nextPredicted = options[Math.floor(Math.random() * options.length)];
    lastPredicted = nextPredicted; 
    
    const currentAmount = moneyLevels[currentLevelIndex];
    const nextIssue = (BigInt(issue) + 1n).toString();

    let tradeCommand = "";
    if (nextPredicted === "BIG") {
        tradeCommand = "🔥Bigট্রেড লাগান 🔥";
    } else if (nextPredicted === "SMALL") {
        tradeCommand = "🔥 Small ট্রেড লাগান 🔥";
    } else if (nextPredicted === "RED") {
        tradeCommand = "🔥RED ট্রেড লাগান 🔥";
    } else if (nextPredicted === "GREEN") {
        tradeCommand = "🔥GREEN ট্রেড লাগান 🔥";
    }

    let message = "";
    if (resultStatus !== "") {
        message += `${resultStatus}\n📊 Last Period ${issue} was ${lastOutcomeText}\n⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯\n\n`;
    }

    message += `💥📊WINGO📊💥\n` +
               `✨ ৩০ সেকেন্ডের ট্রেড 🤩\n\n` +
               `${tradeCommand}\n\n` +
               `⏳ Period: ${nextIssue}\n` +
               `💰 Use Amount: ${currentAmount} TK (Lvl-${currentLevelIndex + 1})\n\n` +
               `🔗 Register Link: https://hgnice.bet/#/register?invitationCode=23638174568`;

    sendTelegramMessage(message);
}

setInterval(fetchGameData, 10000);
fetchGameData();
