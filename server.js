const express = require('express');
const path = require('path');
const app = express();

// Раздаем статические файлы из папки public
app.use(express.static(path.join(__dirname, 'public')));

// Наш API-прокси для Нацбанка
app.get('/api/rate/:currency', async (req, res) => {
    try {
        const currency = req.params.currency;
        // Сервер делает запрос к Нацбанку
        const response = await fetch(`https://api.nbrb.by/exrates/rates/${currency}?parammode=2`);
        
        if (!response.ok) throw new Error('Ошибка Нацбанка');
        
        const data = await response.json();
        res.json(data); // Отдаем чистый JSON нашему фронтенду
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера: ' + error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});