const express = require('express');
const path = require('path');
const app = express();

app.use(express.static(path.join(__dirname, 'public')));

// --- ЗАДАНИЕ 1: Текущий курс ---
app.get('/api/rate/:currency', async (req, res) => {
    try {
        const response = await fetch(`https://api.nbrb.by/exrates/rates/${req.params.currency}?parammode=2`);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- ЗАДАНИЕ 2: Динамика курса за период ---
        function httpGet(url) {
            return new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open('GET', url, true);
                xhr.onload = () => {
                    if (xhr.status === 200) resolve(JSON.parse(xhr.responseText));
                    else reject(new Error(xhr.statusText));
                };
                xhr.onerror = () => reject(new Error("Network Error"));
                xhr.send();
            });
        }

        function loadDynamics() {
            let start = document.getElementById("startDate").value;
            let end = document.getElementById("endDate").value;
            
            if(!start || !end) {
                alert("Выберите даты начала и конца периода!");
                return;
            }

            document.getElementById("loader2").style.display = "block";
            document.getElementById("table2").style.display = "none";

            httpGet(`/api/dynamics/SEK?start=${start}&end=${end}`)
                .then(data => {
                    document.getElementById("loader2").style.display = "none";
                    
                    // --- ГЛАВНАЯ ПРОВЕРКА ---
                    // Если сервер вернул не массив (например, объект с ошибкой), мы это ловим
                    if (!Array.isArray(data)) {
                        alert("Сервер не вернул список. Возможно, выбранные даты некорректны или это будущее время.\nОтвет сервера: " + JSON.stringify(data));
                        return; // Останавливаем выполнение, чтобы не было ошибки
                    }

                    document.getElementById("table2").style.display = "table";
                    let tbody = document.getElementById("body2");
                    tbody.innerHTML = "";
                    
                    // Перебираем массив
                    data.forEach(item => {
                        // Отрезаем время от даты (формат обычно YYYY-MM-DDT00:00:00)
                        let date = item.Date.split("T")[0]; 
                        tbody.innerHTML += `<tr><td>${date}</td><td>${item.Cur_OfficialRate}</td></tr>`;
                    });
                })
                .catch(error => {
                    alert("Ошибка сети: " + error.message);
                    document.getElementById("loader2").style.display = "none";
                });
        }

// --- ЗАДАНИЕ 3: Конвертация (получаем сразу несколько валют) ---
app.get('/api/convert', async (req, res) => {
    try {
        // Запрашиваем 3 валюты: Афганистан (17), Швеция (18), Украина (19)
        // По API Нацбанка мы можем запросить массив, но проще сделать 3 запроса
        const currencies = ['AFN', 'SEK', 'UAH']; 
        const results = await Promise.all(currencies.map(async (cur) => {
            const r = await fetch(`https://api.nbrb.by/exrates/rates/${cur}?parammode=2`);
            return r.json();
        }));
        res.json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
