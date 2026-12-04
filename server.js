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
        const { start, end } = req.query;
        const url = `https://api.nbrb.by/exrates/rates/dynamics/${req.params.currency}?startDate=${start}&endDate=${end}`;
        const response = await fetch(url);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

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
