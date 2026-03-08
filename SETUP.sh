#!/bin/bash
# ============================
# ArogyaMitra Setup Script
# ============================

echo "🌿 Setting up ArogyaMitra - AI Fitness Platform"
echo "================================================"

# Backend Setup
echo ""
echo "📦 Setting up Backend..."
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
echo "✅ Backend dependencies installed"

cd ..

# Frontend Setup
echo ""
echo "⚛️  Setting up Frontend..."
cd frontend
npm install
echo "✅ Frontend dependencies installed"

cd ..

echo ""
echo "================================================"
echo "✅ Setup Complete!"
echo ""
echo "📌 Next Steps:"
echo "1. Edit backend/.env and add your API keys:"
echo "   - GROQ_API_KEY (required for AI features)"
echo "   - YOUTUBE_API_KEY (for exercise videos)"
echo "   - SPOONACULAR_API_KEY (for recipes)"
echo ""
echo "2. Start the backend:"
echo "   cd backend && source venv/bin/activate && python main.py"
echo ""
echo "3. Start the frontend (new terminal):"
echo "   cd frontend && npm run dev"
echo ""
echo "4. Access the app:"
echo "   Frontend: http://localhost:3001"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "🌿 Transforming Lives Through AI-Powered Fitness!"
