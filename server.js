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
        
        let startDate = new Date(start);
        let endDate = new Date(end);
        let today = new Date();
        let minDate = new Date();
        minDate.setDate(today.getDate() - 365); 

        if (startDate < minDate) startDate = minDate;
        if (endDate > today) endDate = today;
        if (startDate > endDate) startDate = endDate;

        const formatDate = (d) => d.toISOString().split('T')[0];
        const url = `https://api.nbrb.by/exrates/rates/dynamics/${req.params.currency}?startDate=${formatDate(startDate)}&endDate=${formatDate(endDate)}`;
        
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
