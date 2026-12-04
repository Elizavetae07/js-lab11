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
app.get('/api/dynamics/:currency', async (req, res) => {
    try {
        let { start, end } = req.query;

        // Функция для переделывания "01.12.2026" в "2026-12-01"
        const fixDate = (dateStr) => {
            if (dateStr.includes('-')) return dateStr; // Уже в правильном формате
            let parts = dateStr.split('.');
            if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
            return dateStr;
        };

        let startDate = fixDate(start);
        let endDate = fixDate(end);

        // ВАЖНО: Используем правильный ID = 464 для шведской кроны (SEK)
        const url = `https://api.nbrb.by/exrates/rates/dynamics/464?startDate=${startDate}&endDate=${endDate}`;
        
        const response = await fetch(url);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- ЗАДАНИЕ 3: Конвертация (3 валюты) ---
app.get('/api/convert', async (req, res) => {
    try {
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
