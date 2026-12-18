import requests
import os
import time

WIKI = "https://dandysworld.miraheze.org/w/api.php"
OUTPUT = "images"

CHARACTERS = [
    "Dandy", "Astro", "Pebble", "Shelly", "Sprout", "Vee", "Goob",
    "Boxten", "Poppy", "Blot", "Brightney", "Brusha", "Connie",
    "Cosmo", "Finn", "Flutter", "Gigi", "Glisten", "Looey",
    "Razzle & Dazzle", "Rodger", "Scraps", "Shrimpo", "Teagan",
    "Tisha", "Toodles", "Yatta", "Rudie", "Ginger", "Coal",
    "Bobette", "Eggson", "Flyte", "Cocoa", "Bassie", "Ribecca",
    "Soulvester", "Eclipse", "Gourdy", "Dyle"
]

HEADERS = {"User-Agent": "DandyWorldFanSite/1.0 (fan site)"}


def safe_name(name):
    return name.lower().replace(" & ", "_").replace(" ", "_").replace("'", "")


def api_get(params):
    r = requests.get(WIKI, params=params, headers=HEADERS, timeout=15)
    r.raise_for_status()
    return r.json()


def find_render(name):
    queries = [
        f'intitle:{name} render',
        f'{name} render',
        f'intitle:{name}Render',
        f'intitle:Render {name}',
    ]
    for q in queries:
        try:
            data = api_get({
                "action": "query",
                "list": "search",
                "srsearch": q,
                "srnamespace": 6,
                "srlimit": 10,
                "format": "json"
            })
            for res in data.get("query", {}).get("search", []):
                title = res["title"].replace("File:", "")
                low = title.lower()
                name_first = name.split()[0].lower()
                if "render" in low and name_first in low:
                    url_data = api_get({
                        "action": "query",
                        "titles": f"File:{title}",
                        "prop": "imageinfo",
                        "iiprop": "url",
                        "format": "json"
                    })
                    for page in url_data.get("query", {}).get("pages", {}).values():
                        if page.get("imageinfo"):
                            return page["imageinfo"][0]["url"], title
        except Exception:
            continue
    return None, None


def download(url, dest):
    try:
        r = requests.get(url, headers=HEADERS, timeout=20, stream=True)
        if r.status_code == 200:
            with open(dest, "wb") as f:
                for chunk in r.iter_content(8192):
                    f.write(chunk)
            return True
    except Exception as e:
        print(f"    ошибка скачивания: {e}")
    return False


def main():
    os.makedirs(OUTPUT, exist_ok=True)
    found = 0
    failed = []

    print(f"📥 Скачиваю {len(CHARACTERS)} рендеров с вики...\n")

    for name in CHARACTERS:
        safe = safe_name(name)
        dest = os.path.join(OUTPUT, safe + ".png")

        if os.path.exists(dest):
            print(f"✓ {name} — уже есть")
            found += 1
            continue

        print(f"… {name} — ищу...")
        url, title = find_render(name)
        if url and download(url, dest):
            print(f"  ✓ Скачано: {title} → {dest}")
            found += 1
        else:
            print(f"  ✗ Не нашёл рендер")
            failed.append(name)

        time.sleep(0.3)

    print(f"\n{'='*50}")
    print(f"✅ Готово: {found}/{len(CHARACTERS)}")
    if failed:
        print(f"\n⚠️ Не найдено ({len(failed)}): {', '.join(failed)}")
        print("   → Эти файлы скачай вручную с вики и положи в images/")


if __name__ == "__main__":
    main()