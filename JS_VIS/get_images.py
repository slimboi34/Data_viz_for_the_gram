import requests

def get_wiki_image(title):
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={title}&prop=pageimages&format=json&pithumbsize=1000"
    res = requests.get(url, headers=headers).json()
    pages = res['query']['pages']
    for page_id in pages:
        if 'thumbnail' in pages[page_id]:
            return pages[page_id]['thumbnail']['source']
    return None

print("Tesla:", get_wiki_image("Tesla_Model_3"))
print("Oil:", get_wiki_image("Oil_platform"))
