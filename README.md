# Discord Expense and Income Tracker

A Discord bot built with Node.js, Express, and MongoDB that allows you to track your personal expenses and income using simple natural-language messages.

## Features

- **Natural Language Input**: Easily log transactions by typing things like `2000 rent` or `+50000 salary`.
- **Automatic Categorization**: Categorizes expenses automatically based on keywords (e.g., "food", "rent", "shopping").
- **Summaries**: Get today's and this month's summaries with top expenses.
- **History & Management**: View recent history, undo the last transaction, or delete specific transactions.
- **Indian Currency Formatting**: Amounts are beautifully formatted (e.g., ₹1,00,000.00).
- **Multi-user Support**: Data is completely isolated per Discord user ID.

## Requirements

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- A Discord Bot Token (with Message Content intent enabled)

## Discord Bot Creation

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications).
2. Create a **New Application** and give it a name.
3. Go to the **Bot** tab on the left.
4. Under **Privileged Gateway Intents**, enable **Message Content Intent**, **Server Members Intent**, and **Presence Intent** (at least Message Content is required for parsing regular chat messages).
5. Click **Reset Token** to get your `DISCORD_BOT_TOKEN`. Save it.
6. Go to **OAuth2 -> URL Generator**.
7. Select scopes: `bot`. Select permissions: `Send Messages`, `Read Messages/View Channels`.
8. Copy the generated URL at the bottom and open it in your browser to invite the bot to your server.

## Setup Instructions

1. **Clone the repository** (if applicable) and navigate to the folder.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your details:
   - `MONGODB_URI`: Your MongoDB connection string.
   - `DISCORD_BOT_TOKEN`: The token you got from the Discord Developer Portal.

4. **Run Locally**:
   ```bash
   npm run dev
   ```
   You should see `MongoDB Connected` and `Discord Bot initialized` in your terminal.

## Using the Bot

In any channel the bot has access to, or in a Direct Message to the bot, type:
- `/start` — Explain how to use the bot
- `/help` — Show supported formats and commands
- `/today` — Show today's income, expenses, and balance
- `/month` — Show current month's summary
- `/balance` — Show total income, total expenses, and current balance
- `/history` — Show recent transactions
- `/delete <id>` — Delete a transaction by its ID
- `/undo` — Remove the most recently added transaction

Simply send a text message to log a transaction:
- `1200 electricity bill` (Defaults to expense)
- `+5000 freelance` (Requires '+' for income)

## PM2 Deployment

To run this bot in a production environment, you can use PM2 to keep it alive forever.

1. Install PM2 globally:
   ```bash
   npm install -g pm2
   ```
2. Start the application:
   ```bash
   pm2 start src/index.js --name "discord-expense-bot"
   ```
3. Setup PM2 to start on system boot:
   ```bash
   pm2 startup
   pm2 save
   ```
4. View logs:
   ```bash
   pm2 logs discord-expense-bot
   ```
