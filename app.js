const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

const posts = [];
let nextPostId = 1;

app.use(express.json());

function authenticateToken(req, res, next) {
	const authHeader = req.headers.authorization;
	const bearerToken = authHeader && authHeader.startsWith('Bearer ')
		? authHeader.split(' ')[1]
		: null;
	const token = bearerToken || req.headers['x-access-token'];

	if (!token) {
		return res.status(401).json({ message: 'Access token is missing' });
	}

	try {
		const decoded = jwt.verify(token, JWT_SECRET);
		req.user = decoded;
		next();
	} catch (error) {
		return res.status(403).json({ message: 'Invalid or expired token' });
	}
}

app.get('/', (req, res) => {
	res.send('Express server is running');
});

app.get('/posts', (req, res) => {
	res.json(posts);
});

app.post('/posts', authenticateToken, (req, res) => {
	const newPost = {
		id: nextPostId++,
		...req.body
	};

	posts.push(newPost);
	res.status(201).json(newPost);
});

app.put('/posts/:id', authenticateToken, (req, res) => {
	const postId = Number(req.params.id);
	const postIndex = posts.findIndex((post) => post.id === postId);

	if (postIndex === -1) {
		return res.status(404).json({ message: 'Post not found' });
	}

	posts[postIndex] = {
		...posts[postIndex],
		...req.body,
		id: postId
	};

	res.json(posts[postIndex]);
});

app.delete('/posts/:id', authenticateToken, (req, res) => {
	const postId = Number(req.params.id);
	const postIndex = posts.findIndex((post) => post.id === postId);

	if (postIndex === -1) {
		return res.status(404).json({ message: 'Post not found' });
	}

	const deletedPost = posts.splice(postIndex, 1)[0];
	res.json(deletedPost);
});

app.listen(PORT, () => {
	console.log(`Server listening on port ${PORT}`);
});

module.exports = app;
