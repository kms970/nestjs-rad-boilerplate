#!/bin/bash

# NestJS RAD Boilerplate - Automated Setup Script
# This script automates the initial setup process

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored message
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Print header
print_header() {
    echo ""
    print_message "$BLUE" "=================================="
    print_message "$BLUE" "$1"
    print_message "$BLUE" "=================================="
    echo ""
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Main setup function
main() {
    print_header "🚀 NestJS RAD Boilerplate Setup"
    
    # Check prerequisites
    print_message "$YELLOW" "📋 Checking prerequisites..."
    
    if ! command_exists node; then
        print_message "$RED" "❌ Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    if ! command_exists npm; then
        print_message "$RED" "❌ npm is not installed."
        exit 1
    fi
    
    NODE_VERSION=$(node -v)
    print_message "$GREEN" "✅ Node.js $NODE_VERSION detected"
    
    if command_exists docker; then
        print_message "$GREEN" "✅ Docker detected"
        HAS_DOCKER=true
    else
        print_message "$YELLOW" "⚠️  Docker not found. You'll need to setup PostgreSQL manually."
        HAS_DOCKER=false
    fi
    
    # Install dependencies
    print_header "📦 Installing Dependencies"
    npm install
    print_message "$GREEN" "✅ Dependencies installed"
    
    # Setup environment
    print_header "⚙️  Setting up Environment"
    if [ ! -f .env ]; then
        cp .env.example .env
        print_message "$GREEN" "✅ Created .env file"
        print_message "$YELLOW" "⚠️  IMPORTANT: Please update JWT secrets in .env before production!"
    else
        print_message "$YELLOW" "⚠️  .env file already exists, skipping..."
    fi
    
    # Docker setup
    if [ "$HAS_DOCKER" = true ]; then
        print_header "🐳 Setting up Docker"
        
        read -p "$(echo -e ${YELLOW}Start PostgreSQL with Docker? [Y/n]:${NC} )" -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]] || [[ -z $REPLY ]]; then
            docker-compose up -d postgres
            print_message "$GREEN" "✅ PostgreSQL container started"
            
            print_message "$YELLOW" "⏳ Waiting for database to be ready (5 seconds)..."
            sleep 5
        else
            print_message "$YELLOW" "⚠️  Skipping Docker setup. Make sure PostgreSQL is running."
        fi
    fi
    
    # Prisma setup
    print_header "🗄️  Setting up Database"
    
    print_message "$YELLOW" "🔧 Generating Prisma Client..."
    npm run prisma:generate
    print_message "$GREEN" "✅ Prisma Client generated"
    
    print_message "$YELLOW" "🗄️  Running migrations..."
    npm run prisma:migrate
    print_message "$GREEN" "✅ Migrations completed"
    
    read -p "$(echo -e ${YELLOW}Seed database with test users? [Y/n]:${NC} )" -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]] || [[ -z $REPLY ]]; then
        npm run prisma:seed
        print_message "$GREEN" "✅ Database seeded"
        echo ""
        print_message "$BLUE" "Test Accounts Created:"
        print_message "$NC" "  Admin: admin@example.com / Admin123!"
        print_message "$NC" "  User:  user@example.com / User123!"
    fi
    
    # Complete
    print_header "🎉 Setup Complete!"
    
    print_message "$GREEN" "Your NestJS RAD Boilerplate is ready!"
    echo ""
    print_message "$BLUE" "Next Steps:"
    print_message "$NC" "  1. Run: npm run start:dev"
    print_message "$NC" "  2. Visit: http://localhost:3000/api/v1"
    print_message "$NC" "  3. Swagger: http://localhost:3000/docs"
    echo ""
    print_message "$YELLOW" "📚 Documentation:"
    print_message "$NC" "  - Quick Start: cat SETUP.md"
    print_message "$NC" "  - Full Guide:  cat README.md"
    print_message "$NC" "  - Commands:    make help"
    echo ""
    
    read -p "$(echo -e ${YELLOW}Start development server now? [Y/n]:${NC} )" -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]] || [[ -z $REPLY ]]; then
        print_message "$GREEN" "🚀 Starting development server..."
        npm run start:dev
    else
        print_message "$BLUE" "👋 Run 'npm run start:dev' when you're ready!"
    fi
}

# Run main function
main

