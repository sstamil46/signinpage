const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

// MongoDB connection
mongoose.connect('mongodb+srv://sentamil861-db:YourPasswordHere@cluster0.xuyqoia.mongodb.net/mydatabase', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => console.log('Connected to MongoDB'));

// User schema
const userSchema = new mongoose.Schema({
    username: String,
    password: String
});
const User = mongoose.model('User', userSchema);

// Chat schema
const chatSchema = new mongoose.Schema({
    username: String,
    message: String,
    reply: String,
    timestamp: { type: Date, default: Date.now }
});
const Chat = mongoose.model('Chat', chatSchema);

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Sign-in endpoint
app.post('/api/signin', async (req, res) => {
    const { username, password } = req.body;
    let user = await User.findOne({ username });
    if (!user) {
        // Register new user for demo
        user = new User({ username, password });
        await user.save();
    }
    if (user.password === password) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    // Bot generates a question related to the user's message
    let reply;
    if (message.toLowerCase().includes('weather')) {
        reply = 'What city would you like to know the weather for?';
    } else if (message.toLowerCase().includes('book')) {
        reply = 'What is the title or author of the book you are interested in?';
    } else if (message.toLowerCase().includes('movie')) {
        reply = 'Which movie would you like to talk about?';
    } else if (message.trim().endsWith('?')) {
        reply = 'That is an interesting question! Can you tell me more?';
    } else {
        reply = 'Can you ask me a question or tell me what you want to know?';
    }
    // Save chat to DB (no user context for demo)
    await Chat.create({ username: 'demo', message, reply });
    res.json({ reply });
});

// Serve home.html after sign-in
app.get('/home.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'home.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
