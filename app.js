const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Твоя реальная ссылка с твоим паролем и адресом кластера
const dbURI = 'mongodb+srv://parpibekovn_db_user:9om8WXfamyilfBiq@cluster0.sqswxb0.mongodb.net/taskDB?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(dbURI)
    .then(() => console.log('✅ ПОДКЛЮЧЕНО К ОБЛАЧНОЙ МОНГО (Cluster0)!'))
    .catch(err => console.error('❌ ОШИБКА ПОДКЛЮЧЕНИЯ:', err));

// Схема задачи (Вариант B)
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
    createdAt: { type: Date, default: Date.now }
});

const Task = mongoose.model('Task', taskSchema);

// --- API ENDPOINTS ---

// 1. Создать задачу (POST /tasks)
app.post('/tasks', async (req, res) => {
    try {
        const task = new Task(req.body);
        await task.save();
        res.status(201).json(task);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 2. Получить все задачи + Сортировка (GET /tasks)
app.get('/tasks', async (req, res) => {
    const sortOrder = req.query.sort === 'desc' ? -1 : 1;
    const tasks = await Task.find().sort({ createdAt: sortOrder });
    res.json(tasks);
});

// 3. Получить одну задачу по ID (GET /tasks/:id)
app.get('/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ error: "Задача не найдена" });
        res.json(task);
    } catch (err) {
        res.status(400).json({ error: "Некорректный ID" });
    }
});

// 4. Удалить задачу (DELETE /tasks/:id)
app.delete('/tasks/:id', async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ error: "Ошибка при удалении" });
    }
});

// 5. Поиск по названию (GET /tasks/search)
app.get('/tasks/search', async (req, res) => {
    const query = req.query.q || "";
    const tasks = await Task.find({ title: new RegExp(query, 'i') });
    res.json(tasks);
});

// 6. Статистика (БОНУС)
app.get('/tasks/stats', async (req, res) => {
    const stats = {
        todo: await Task.countDocuments({ status: 'todo' }),
        inProgress: await Task.countDocuments({ status: 'in-progress' }),
        done: await Task.countDocuments({ status: 'done' })
    };
    res.json(stats);
});

app.listen(3000, () => console.log('🚀 Сервер запущен! Слушаем порт 3000...'));