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

        // --- ЗАДАНИЕ 2 (Промисификация) ---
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

            // --- ЗАДАНИЕ 2: Динамика курса за период (с защитой от старых дат) ---
app.get('/api/dynamics/:currency', async (req, res) => {
    try {
        let { start, end } = req.query;
        
        // 1. Превращаем строки в объекты Date
        let startDate = new Date(start);
        let endDate = new Date(end);
        let today = new Date();
        
        // 2. Вычисляем дату "год назад" (максимально допустимая глубина)
        let minDate = new Date();
        minDate.setDate(today.getDate() - 365); 

        // 3. Если пользователь выбрал слишком старую дату — сдвигаем её
        if (startDate < minDate) {
            startDate = minDate;
        }
        
        // 4. Если дата конца в будущем — ставим сегодня
        if (endDate > today) {
            endDate = today;
        }

        // 5. Если после сдвига начало стало позже конца — ставим начало = конец
        if (startDate > endDate) {
            startDate = endDate;
        }

        // Форматируем в YYYY-MM-DD для API
        const formatDate = (d) => d.toISOString().split('T')[0];
        
        const url = `https://api.nbrb.by/exrates/rates/dynamics/${req.params.currency}?startDate=${formatDate(startDate)}&endDate=${formatDate(endDate)}`;
        const response = await fetch(url);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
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
