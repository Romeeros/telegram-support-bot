require("dotenv").config();

const { Telegraf } = require("telegraf");
const XLSX = require("xlsx");
const fs = require("fs");

const bot = new Telegraf(process.env.BOT_TOKEN);

// Menyimpan user yang sedang diminta mengisi nama radio
const waitingRadio = new Set();

bot.start((ctx) => {
    waitingRadio.add(ctx.from.id);

    ctx.reply(`
📻 Selamat datang di Technical Support PT Svara.

Sebelum melanjutkan, silakan masukkan *Nama Radio* Anda.

Contoh:
• RRI Bandung
• Sonora FM
• Elshinta FM
`, {
        parse_mode: "Markdown"
    });
});

// Menangani semua pesan teks
bot.on("text", (ctx) => {

    // Jika bukan sedang diminta nama radio, abaikan
    if (!waitingRadio.has(ctx.from.id)) return;

    const radio = ctx.message.text;
    const user = ctx.from;

    waitingRadio.delete(user.id);

    const now = new Date();

    const data = {
        "Nama Radio": radio,
        "ID Telegram": user.id,
        "Nama": user.first_name,
        "Username": user.username || "-",
        "Tanggal": now.toLocaleDateString("id-ID"),
        "Jam": now.toLocaleTimeString("id-ID")
    };

    console.log("=== USER BARU ===");
    console.log(data);
    console.log("=================");

    const file = "data_radio.xlsx";

    let workbook;
    let worksheet;
    let rows = [];

    if (fs.existsSync(file)) {
        workbook = XLSX.readFile(file);
        worksheet = workbook.Sheets["Data"];
        rows = XLSX.utils.sheet_to_json(worksheet);
    } else {
        workbook = XLSX.utils.book_new();
    }

    rows.push(data);

    worksheet = XLSX.utils.json_to_sheet(rows);

    if (!workbook.Sheets["Data"]) {
        XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    } else {
        workbook.Sheets["Data"] = worksheet;
    }

    XLSX.writeFile(workbook, file);

    ctx.reply(`
👋 Selamat datang di Technical Support PT Svara.

Silakan ikuti langkah-langkah berikut sebelum menghubungi admin.

1️⃣ Update Aircast
🔗 https://contoh-link-update-aircast.com

2️⃣ Memperbaiki Aircast & Backup
🔗 https://contoh-link-backup-aircast.com

❗ Apabila masih belum berhasil,
silakan hubungi admin @reynzt
`);
});

bot.launch();

console.log("✅ Bot berhasil dijalankan!");