const express = require('express');
const Todo = require('../models/Todo');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, async(req, res) => {
    try{
        const {title, description, priority, dueDate} = req.body;
        const todo = new Todo({
            title,
            description,
            priority,
            dueDate,
            user: req.user._id
        });

        await todo.save();
        res.status(201).json(todo);
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la création de la tâche'});
    }
})

router.get('/', auth, async(req, res) => {
    try{
        const {page=1, limit=10, completed} = req.query;

        const filter = {user: req.user._id};

        if(completed !== undefined){
            filter.completed = completed === 'true';
        }

        const todos = await Todo.find(filter)
            .sort({createdAt: -1})
            .limit(limit)
            .skip((page - 1) * limit);
        
        const total = await Todo.countDocuments(filter);

        res.json({
            todos,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la récupération des tâches'});
    }
});

router.put('/:id', auth, async (req, res) => {
    try{
        const todo = await Todo.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if(!todo){
            return res.status(404).json({message: 'Tache non trouvée'});
        }

        Object.assign(todo, req.body);
        await todo.save();
        res.json(todo);
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la mise à jour de la tâche'});
    }
});

router.delete('/:id', auth, async (req, res) => {
    try{
        const todo = await Todo.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if(!todo){
            return res.status(404).json({message: 'Tache non trouvée'});
        }

        res.json(todo);
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la suppression de la tâche'});
    }
});

module.exports = router;
