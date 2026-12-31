import axios from "axios"
import nodemailer from "nodemailer"

const ALERT_TIMEOUT_MS = 5000;

const validateStatus = (statusCode) => {
    return statusCode < 500
}

const getTransporter = () => {
    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const withTimeout = (promise, ms = ALERT_TIMEOUT_MS, label = 'Operation') => {
    let timerId;

    const timerPromise = new Promise((_, reject) => {
        timerId = setTimeout(() => {
            const error = new Error(`${label} timed out after ${ms}ms`);
            error.name = 'TimeoutError';
            reject(error);
        }, ms);
    });

    return Promise.race([promise, timerPromise]).finally(() => {
        clearTimeout(timerId);
    });
};

const pingUrl = async (url) => {
    const startTime = Date.now();
    try {
        const response = await axios.get(url, {
            timeout: 10000,
            validateStatus
        })
        const responseTime = Date.now() - startTime
        return { status: "up", statusCode: response.status, responseTime }
    } catch (error) {
        const responseTime = Date.now() - startTime
        return { status: "down", statusCode: null, responseTime }
    }
}

const checkWithRetry = async (url) => {
    const firstpingResult = await pingUrl(url)

    if (firstpingResult.status === "up") return firstpingResult

    await wait(5000)
    const retryPing = await pingUrl(url)

    return retryPing
}

const sendTelegramAlert = async (monitor, type) => {
    let text = '';

    if (type === 'down') {
        text = `🚨 ALERT: Monitor "${monitor.name}" (${monitor.url}) went down at ${new Date().toISOString()}.`;
    } else if (type === 'up') {
        text = `✅ RESOLVED: Monitor "${monitor.name}" (${monitor.url}) has recovered and is now UP.`;
    }

    try {
        const info = await withTimeout(
            axios.post(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                chat_id: process.env.TELEGRAM_CHAT_ID,
                text
            }),
            ALERT_TIMEOUT_MS,
            'Telegram send'
        );

        console.log(`[Telegram Success] Sent "${type}" alert for monitor: "${monitor.name}"`);
        return info;
    } catch (error) {
        console.error(`Failed to send Telegram alert for monitor ${monitor?._id}: ${error.message}`);
        throw error;
    }
}

export { pingUrl, checkWithRetry, sendTelegramAlert }
