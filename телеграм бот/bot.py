import asyncio
import os
import aiohttp
from aiogram import Bot, Dispatcher, F
from aiogram.types import Message
from aiogram.filters import CommandStart, Command
from dotenv import load_dotenv

load_dotenv()

bot = Bot(token=os.getenv("BOT_TOKEN"))
dp = Dispatcher()

DEEPGRAM_TOKEN = os.getenv("deepgram_TOKEN")
DEEPGRAM_URL = "https://api.deepgram.com/v1/listen?model=nova-2&language=ru&smart_format=true"


async def transcribe(audio_bytes: bytes) -> str:
    headers = {
        "Authorization": f"Token {DEEPGRAM_TOKEN}",
        "Content-Type": "audio/ogg",
    }
    async with aiohttp.ClientSession() as session:
        async with session.post(DEEPGRAM_URL, data=audio_bytes, headers=headers) as resp:
            data = await resp.json()
            return data["results"]["channels"][0]["alternatives"][0]["transcript"]


@dp.message(CommandStart())
async def cmd_start(message: Message):
    await message.answer(
        f"Привет, {message.from_user.first_name}! Я работаю.\n"
        "Отправь голосовое сообщение — расшифрую в текст."
    )


@dp.message(Command("help"))
async def cmd_help(message: Message):
    await message.answer(
        "Доступные команды:\n/start — запуск\n/help — помощь\n\n"
        "Отправь голосовое сообщение — расшифрую в текст."
    )


@dp.message(F.voice)
async def handle_voice(message: Message):
    status = await message.answer("Расшифровываю...")

    file = await bot.get_file(message.voice.file_id)
    file_bytes = await bot.download_file(file.file_path)
    audio_data = file_bytes.read()

    try:
        transcript = await transcribe(audio_data)
        if transcript:
            await status.edit_text(f"📝 {transcript}")
        else:
            await status.edit_text("Не удалось распознать речь.")
    except Exception as e:
        await status.edit_text(f"Ошибка при расшифровке: {e}")


@dp.message(F.text)
async def echo(message: Message):
    await message.answer(message.text)


async def main():
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
