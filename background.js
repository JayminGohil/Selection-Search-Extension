function updateContextMenu() {

    chrome.contextMenus.removeAll(() => {

        chrome.storage.sync.get({ services: [] }, (data) => {
            const enabledServices = data.services.filter(s => s.enabled);

            if (enabledServices.length > 0) {
                chrome.contextMenus.create({
                    id: 'search-parent',
                    title: "Selection Search",
                    contexts: ['selection']
                });

                enabledServices.forEach(service => {
                    chrome.contextMenus.create({
                        id: service.id,
                        title: service.title,
                        parentId: 'search-parent',
                        contexts: ['selection']
                    });
                });
            }
        });
    });
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.sync.get('services', (data) => {
        if (!data.services) {
            const defaultServices = [
                { id: 'google', title: 'Google', url: 'https://www.google.com/search?q=%s', logo: 'google.svg', enabled: true },
                { id: 'youtube', title: 'YouTube', url: 'https://www.youtube.com/results?search_query=%s', logo: 'youtube.svg', enabled: true },
                { id: 'wikipedia', title: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Special:Search?search=%s', logo: 'wikipedia.svg', enabled: true },
                { id: 'chatgpt', title: 'ChatGPT', url: 'https://chat.openai.com/?q=%s', logo: 'chatgpt.svg', enabled: false },
                { id: 'reddit', title: 'Reddit', url: 'https://www.reddit.com/search/?q=%s', logo: 'reddit.svg', enabled: false },
                { id: 'facebook', title: 'Facebook', url: 'https://www.facebook.com/search/top?q=%s', logo: 'facebook.svg', enabled: false },
                { id: 'amazon_com', title: 'Amazon.com', url: 'https://www.amazon.com/s?k=%s', logo: 'amazon.svg', enabled: false },
                { id: 'amazon_in', title: 'Amazon.in', url: 'https://www.amazon.in/s?k=%s', logo: 'amazon.svg', enabled: false },
                { id: 'stackoverflow', title: 'Stack Overflow', url: 'https://stackoverflow.com/search?q=%s', logo: 'stackoverflow.svg', enabled: true },
                { id: 'github_repo', title: 'GitHub Repos', url: 'https://github.com/search?q=%s&type=repositories', logo: 'github.svg', enabled: false },
                { id: 'github_users', title: 'GitHub Users', url: 'https://github.com/search?q=%s&type=users', logo: 'github.svg', enabled: false },
                { id: 'gmaps', title: 'Google Maps', url: 'https://www.google.com/maps/search/%s', logo: 'gmaps.svg', enabled: false },
                { id: 'steam', title: 'Steam Store', url: 'https://store.steampowered.com/search/?term=%s', logo: 'steam.svg', enabled: false },
                { id: 'alibaba', title: 'Alibaba.com', url: 'https://www.alibaba.com/trade/search?SearchText=%s', logo: 'alibaba.svg', enabled: false },
                { id: 'etsy', title: 'Etsy', url: 'https://www.etsy.com/in-en/search?q=%s&ref=search_bar', logo: 'etsy.svg', enabled: false },
                    { id: 'x', title:'X (Twitter)', url: 'https://x.com/search?q=%s', logo:'x.svg', enabled: false},
            ];

            chrome.storage.sync.set({ services: defaultServices });
        }
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (!info.selectionText) return;

    chrome.storage.sync.get({ services: [] }, (data) => {
        const clickedService = data.services.find(s => s.id === info.menuItemId);
        if (clickedService) {
            const searchUrl = clickedService.url.replace('%s', encodeURIComponent(info.selectionText));
            chrome.tabs.create({ url: searchUrl });
        }
    });
});

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.services) {
        updateContextMenu();
    }
});

updateContextMenu();