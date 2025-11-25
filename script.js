const API_URL = 'https://api.green-api.com';

function getApiUrl(method) {
    const idInstance = document.getElementById('idInstance').value.trim();
    const apiToken = document.getElementById('apiTokenInstance').value.trim();

    if (!idInstance || !apiToken) {
        showError('Пожалуйста, заполните idInstance и ApiTokenInstance');
        return null;
    }

    return `${API_URL}/waInstance${idInstance}/${method}/${apiToken}`;
}

function showLoading(show) {
    const loading = document.getElementById('loading');
    if (show) {
        loading.classList.add('active');
    } else {
        loading.classList.remove('active');
    }
}

function showResponse(data, isError = false) {
    const output = document.getElementById('responseOutput');
    const timestamp = new Date().toLocaleString('ru-RU');
    const separator = '\n' + '='.repeat(50) + '\n';

    const formattedData = JSON.stringify(data, null, 2);
    const prefix = isError ? '[ERROR]' : '[SUCCESS]';

    output.value = `${prefix} ${timestamp}${separator}${formattedData}${separator}${output.value}`;
}

function showError(message) {
    showResponse({ error: message }, true);
}

async function makeRequest(url, method = 'GET', body = null) {
    showLoading(true);

    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);
        const data = await response.json();

        showLoading(false);

        if (!response.ok) {
            showResponse({
                status: response.status,
                statusText: response.statusText,
                error: data
            }, true);
            return null;
        }

        showResponse(data);
        return data;

    } catch (error) {
        showLoading(false);
        showResponse({
            error: 'Ошибка сети или сервера',
            message: error.message
        }, true);
        return null;
    }
}

async function getSettings() {
    const url = getApiUrl('getSettings');
    if (!url) return;

    await makeRequest(url);
}

async function getStateInstance() {
    const url = getApiUrl('getStateInstance');
    if (!url) return;

    await makeRequest(url);
}

async function sendMessage() {
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!phoneNumber) {
        showError('Пожалуйста, введите номер телефона');
        return;
    }

    if (!message) {
        showError('Пожалуйста, введите сообщение');
        return;
    }

    const url = getApiUrl('sendMessage');
    if (!url) return;

    const body = {
        chatId: `${phoneNumber}@c.us`,
        message: message
    };

    await makeRequest(url, 'POST', body);
}

async function sendFileByUrl() {
    const phoneNumber = document.getElementById('phoneNumberFile').value.trim();
    const fileUrl = document.getElementById('fileUrl').value.trim();

    if (!phoneNumber) {
        showError('Пожалуйста, введите номер телефона');
        return;
    }

    if (!fileUrl) {
        showError('Пожалуйста, введите URL файла');
        return;
    }

    const url = getApiUrl('sendFileByUrl');
    if (!url) return;

    const body = {
        chatId: `${phoneNumber}@c.us`,
        urlFile: fileUrl,
        fileName: fileUrl.split('/').pop() || 'file'
    };

    await makeRequest(url, 'POST', body);
}

window.addEventListener('load', function() {
    const savedIdInstance = localStorage.getItem('idInstance');
    const savedApiToken = localStorage.getItem('apiTokenInstance');

    if (savedIdInstance) {
        document.getElementById('idInstance').value = savedIdInstance;
    }
    if (savedApiToken) {
        document.getElementById('apiTokenInstance').value = savedApiToken;
    }

    document.getElementById('responseOutput').value = 'Готов к работе! Введите параметры подключения и нажмите на кнопку метода.\n\n';
});

document.getElementById('idInstance').addEventListener('change', function(e) {
    localStorage.setItem('idInstance', e.target.value);
});

document.getElementById('apiTokenInstance').addEventListener('change', function(e) {
    localStorage.setItem('apiTokenInstance', e.target.value);
});
