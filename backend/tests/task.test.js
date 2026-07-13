const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const Task = require('../models/Task');
const User = require('../models/User');

jest.mock('../src/models/Task');
jest.mock('../src/models/User');

describe('Task Endpoints', () => {
  let token;
  const mockUserId = '507f1f77bcf86cd799439011';
  const mockUser = {
    _id: mockUserId,
    username: 'testuser',
    email: 'test@example.com',
    role: 'user',
  };

  beforeAll(() => {
    // Generate valid JWT for testing
    token = jwt.sign({ id: mockUserId }, 'devopsx2_secret_token_123456789', {
      expiresIn: '1h',
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
    // Default User.findById mock for protect middleware
    User.findById.mockResolvedValue(mockUser);
  });

  describe('GET /api/tasks', () => {
    it('should fetch all tasks for authorized user', async () => {
      const mockTasks = [
        { _id: '1', title: 'Task 1', createdBy: mockUserId },
        { _id: '2', title: 'Task 2', createdBy: mockUserId },
      ];

      // Mock Task.find().populate().populate().sort() chain
      Task.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            sort: jest.fn().mockResolvedValue(mockTasks),
          }),
        }),
      });

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toEqual(2);
      expect(res.body.data).toEqual(mockTasks);
    });

    it('should return 401 if token is missing', async () => {
      const res = await request(app).get('/api/tasks');
      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/tasks', () => {
    it('should create a task successfully', async () => {
      const taskInput = {
        title: 'New Task',
        description: 'New Description',
      };

      const mockCreatedTask = {
        _id: 'task123',
        title: 'New Task',
        description: 'New Description',
        createdBy: mockUserId,
      };

      Task.create.mockResolvedValue(mockCreatedTask);
      Task.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockCreatedTask),
        }),
      });

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send(taskInput);

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toEqual('New Task');
    });
  });
});
