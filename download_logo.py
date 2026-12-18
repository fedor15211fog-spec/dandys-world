import requests
import os

# Прямая ссылка на файл логотипа с вики Dandy's World
LOGO_URL = "https://dandysworld.miraheze.org/wiki/Special:FilePath/Game_Logo.png"
OUTPUT = "images/logo.png"

def main():
    os.makedirs("images", exist_ok=True)

    print("📥 Скачиваю логотип Dandy's World...")
    headers = {"User-Agent": "DandyWorldFanSite/1.0 (fan site)"}

    try:
        r = requests.get(LOGO_URL, headers=headers, timeout=30)
        if r.status_code == 200:
            with open(OUTPUT, "wb") as f:
                f.write(r.content)
            print(f"✅ Готово! Логотип сохранён: {OUTPUT}")
        else:
            print(f"❌ Ошибка: сервер вернул {r.status_code}")
            print("   Скачай логотип вручную:")
            print("   https://dandysworld.miraheze.org/wiki/File:Game_Logo.png")
    except Exception as e:
        print(f"❌ Ошибка сети: {e}")
        print("   Проверь интернет и попробуй снова.")

if __name__ == "__main__":
    main()