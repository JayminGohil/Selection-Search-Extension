const servicesListDiv = document.getElementById('services-list');
const addServiceForm = document.getElementById('add-service-form');
const newServiceNameInput = document.getElementById('new-service-name');
const newServiceUrlInput = document.getElementById('new-service-url');

const defaultServices = [
    { id: 'google',        title: 'Google',        url: 'https://www.google.com/search?q=%s',                   logo: 'google.svg',        enabled: true },
    { id: 'youtube',       title: 'YouTube',       url: 'https://www.youtube.com/results?search_query=%s',      logo: 'youtube.svg',       enabled: true },
    { id: 'wikipedia',     title: 'Wikipedia',     url: 'https://en.wikipedia.org/wiki/Special:Search?search=%s', logo: 'wikipedia.svg',     enabled: true },
    { id: 'chatgpt',       title: 'ChatGPT',       url: 'https://chat.openai.com/?q=%s',                        logo: 'chatgpt.svg',       enabled: false },
    { id: 'reddit',        title: 'Reddit',        url: 'https://www.reddit.com/search/?q=%s',                  logo: 'reddit.svg',        enabled: false },
    { id: 'facebook',      title: 'Facebook',      url: 'https://www.facebook.com/search/top?q=%s',             logo: 'facebook.svg',      enabled: false },
    { id: 'amazon_com',    title: 'Amazon.com',    url: 'https://www.amazon.com/s?k=%s',                        logo: 'amazon.svg',    enabled: false },
    { id: 'amazon_in',     title: 'Amazon.in',     url: 'https://www.amazon.in/s?k=%s',                         logo: 'amazon.svg',     enabled: false },
    { id: 'stackoverflow', title: 'Stack Overflow',url: 'https://stackoverflow.com/search?q=%s',                logo: 'stackoverflow.svg', enabled: true },
    { id: 'github_repo',   title: 'GitHub Repos',  url: 'https://github.com/search?q=%s&type=repositories',     logo: 'github.svg',        enabled: false },
    { id: 'github_users',  title: 'GitHub Users',  url: 'https://github.com/search?q=%s&type=users',            logo: 'github.svg',        enabled: false },
    { id: 'gmaps',         title: 'Google Maps',   url: 'https://www.google.com/maps/search/%s',       logo: 'gmaps.svg',         enabled: false },
    { id: 'steam',         title: 'Steam Store',   url: 'https://store.steampowered.com/search/?term=%s',       logo: 'steam.svg',         enabled: false },
    { id: 'alibaba',       title: 'Alibaba.com',   url: 'https://www.alibaba.com/trade/search?SearchText=%s',   logo: 'alibaba.svg',       enabled: false },
    { id: 'etsy',          title: 'Etsy',          url: 'https://www.etsy.com/in-en/search?q=%s&ref=search_bar', logo: 'etsy.svg',          enabled: false },
    { id: 'x', title:'X (Twitter)', url: 'https://x.com/search?q=%s', logo:'x.svg', enabled: false},
];

function loadServices() {
    chrome.storage.sync.get({ services: defaultServices }, (data) => {
        if (chrome.runtime.lastError) {
            console.error('Error loading services:', chrome.runtime.lastError);
            return;
        }
        renderServices(data.services);
    });
}

function renderServices(services) {
    servicesListDiv.innerHTML = '';
    services.forEach((service, index) => {
        if (!service.logo) {
            const defaultService = defaultServices.find(ds => ds.id === service.id);
            if (defaultService) {
                service.logo = defaultService.logo;
            } else {
                service.logo = 'default.svg';
            }
        }
        
        const item = document.createElement('div');
        item.className = 'service-item';
        const logoUrl = chrome.runtime.getURL(`logos/${service.logo}`);
        
        item.innerHTML = `
            <img src="${logoUrl}" alt="${service.title}" class="service-logo" />
            <span class="service-title">${service.title}</span>
            <label class="toggle-switch">
                <input type="checkbox" class="toggle-input" ${service.enabled ? 'checked' : ''}>
                <span class="slider"></span>
            </label>
            ${!defaultServices.find(s => s.id === service.id) ? `<button class="remove-btn" data-index="${index}">x</button>` : ''}
        `;

        const logoImg = item.querySelector('.service-logo');
        logoImg.onerror = () => {
            logoImg.style.display = 'none';
            console.error(`Logo not found for '${service.id}'. Looked for: ${logoImg.src}`);
        };

        servicesListDiv.appendChild(item);

        item.querySelector('.toggle-input').addEventListener('change', (e) => {
            services[index].enabled = e.target.checked;
            saveServices(services);
        });

        const removeBtn = item.querySelector('.remove-btn');
        if (removeBtn) {
            removeBtn.addEventListener('click', () => {
                services.splice(index, 1);
                saveServices(services);
                renderServices(services);
            });
        }
    });
}

function saveServices(services) {
    chrome.storage.sync.set({ services: services }, () => {
        if (chrome.runtime.lastError) {
            console.error('Error saving services:', chrome.runtime.lastError);
        }
    });
}

if (addServiceForm) {
    addServiceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = newServiceNameInput.value.trim();
        const url = newServiceUrlInput.value.trim();
        
        if (name && url && url.includes('%s')) {
            chrome.storage.sync.get({ services: defaultServices }, (data) => {
                const newServices = data.services;
                newServices.push({
                    id: `custom-${Date.now()}`,
                    title: name,
                    url: url,
                    logo: 'default.svg',
                    enabled: true
                });
                saveServices(newServices);
                renderServices(newServices);
                addServiceForm.reset();
            });
        } else {
            alert("Please provide a valid name and a URL containing '%s'.");
        }
    });
}

document.addEventListener('DOMContentLoaded', loadServices);