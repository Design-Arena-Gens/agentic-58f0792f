from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timedelta
import uuid

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class Book(BaseModel):
    id: str
    title: str
    author: str
    isbn: str
    category: str
    total_copies: int
    available_copies: int
    description: Optional[str] = None
    published_year: Optional[int] = None

class BookCreate(BaseModel):
    title: str
    author: str
    isbn: str
    category: str
    total_copies: int
    description: Optional[str] = None
    published_year: Optional[int] = None

class Member(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    membership_date: str
    active: bool = True

class MemberCreate(BaseModel):
    name: str
    email: str
    phone: str

class BorrowRecord(BaseModel):
    id: str
    book_id: str
    member_id: str
    borrow_date: str
    due_date: str
    return_date: Optional[str] = None
    status: str

class BorrowCreate(BaseModel):
    book_id: str
    member_id: str

books_db = {}
members_db = {}
borrow_records_db = {}

def init_sample_data():
    sample_books = [
        {
            "title": "To Kill a Mockingbird",
            "author": "Harper Lee",
            "isbn": "978-0-06-112008-4",
            "category": "Fiction",
            "total_copies": 5,
            "description": "A classic novel of modern American literature",
            "published_year": 1960
        },
        {
            "title": "1984",
            "author": "George Orwell",
            "isbn": "978-0-452-28423-4",
            "category": "Fiction",
            "total_copies": 4,
            "description": "A dystopian social science fiction novel",
            "published_year": 1949
        },
        {
            "title": "The Great Gatsby",
            "author": "F. Scott Fitzgerald",
            "isbn": "978-0-7432-7356-5",
            "category": "Fiction",
            "total_copies": 3,
            "description": "A novel about the American dream",
            "published_year": 1925
        },
        {
            "title": "Pride and Prejudice",
            "author": "Jane Austen",
            "isbn": "978-0-14-143951-8",
            "category": "Romance",
            "total_copies": 4,
            "description": "A romantic novel of manners",
            "published_year": 1813
        },
        {
            "title": "The Catcher in the Rye",
            "author": "J.D. Salinger",
            "isbn": "978-0-316-76948-0",
            "category": "Fiction",
            "total_copies": 3,
            "description": "A story about teenage rebellion",
            "published_year": 1951
        },
        {
            "title": "Harry Potter and the Sorcerer's Stone",
            "author": "J.K. Rowling",
            "isbn": "978-0-439-70818-8",
            "category": "Fantasy",
            "total_copies": 6,
            "description": "The first book in the Harry Potter series",
            "published_year": 1997
        },
        {
            "title": "The Hobbit",
            "author": "J.R.R. Tolkien",
            "isbn": "978-0-547-92822-7",
            "category": "Fantasy",
            "total_copies": 4,
            "description": "A fantasy adventure novel",
            "published_year": 1937
        },
        {
            "title": "Sapiens",
            "author": "Yuval Noah Harari",
            "isbn": "978-0-062-31609-6",
            "category": "Non-Fiction",
            "total_copies": 5,
            "description": "A brief history of humankind",
            "published_year": 2011
        }
    ]
    
    for book_data in sample_books:
        book_id = str(uuid.uuid4())
        books_db[book_id] = {
            "id": book_id,
            "available_copies": book_data["total_copies"],
            **book_data
        }

init_sample_data()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/books", response_model=List[Book])
async def get_books(search: Optional[str] = None, category: Optional[str] = None):
    books = list(books_db.values())
    
    if search:
        search_lower = search.lower()
        books = [b for b in books if 
                 search_lower in b["title"].lower() or 
                 search_lower in b["author"].lower() or
                 search_lower in b["isbn"].lower()]
    
    if category:
        books = [b for b in books if b["category"].lower() == category.lower()]
    
    return books

@app.get("/api/books/{book_id}", response_model=Book)
async def get_book(book_id: str):
    if book_id not in books_db:
        raise HTTPException(status_code=404, detail="Book not found")
    return books_db[book_id]

@app.post("/api/books", response_model=Book)
async def create_book(book: BookCreate):
    book_id = str(uuid.uuid4())
    new_book = {
        "id": book_id,
        "available_copies": book.total_copies,
        **book.dict()
    }
    books_db[book_id] = new_book
    return new_book

@app.put("/api/books/{book_id}", response_model=Book)
async def update_book(book_id: str, book: BookCreate):
    if book_id not in books_db:
        raise HTTPException(status_code=404, detail="Book not found")
    
    current_available = books_db[book_id]["available_copies"]
    updated_book = {
        "id": book_id,
        "available_copies": current_available,
        **book.dict()
    }
    books_db[book_id] = updated_book
    return updated_book

@app.delete("/api/books/{book_id}")
async def delete_book(book_id: str):
    if book_id not in books_db:
        raise HTTPException(status_code=404, detail="Book not found")
    
    active_borrows = [r for r in borrow_records_db.values() 
                      if r["book_id"] == book_id and r["status"] == "borrowed"]
    if active_borrows:
        raise HTTPException(status_code=400, detail="Cannot delete book with active borrows")
    
    del books_db[book_id]
    return {"message": "Book deleted successfully"}

@app.get("/api/members", response_model=List[Member])
async def get_members():
    return list(members_db.values())

@app.get("/api/members/{member_id}", response_model=Member)
async def get_member(member_id: str):
    if member_id not in members_db:
        raise HTTPException(status_code=404, detail="Member not found")
    return members_db[member_id]

@app.post("/api/members", response_model=Member)
async def create_member(member: MemberCreate):
    member_id = str(uuid.uuid4())
    new_member = {
        "id": member_id,
        "membership_date": datetime.now().isoformat(),
        "active": True,
        **member.dict()
    }
    members_db[member_id] = new_member
    return new_member

@app.put("/api/members/{member_id}", response_model=Member)
async def update_member(member_id: str, member: MemberCreate):
    if member_id not in members_db:
        raise HTTPException(status_code=404, detail="Member not found")
    
    updated_member = {
        **members_db[member_id],
        **member.dict()
    }
    members_db[member_id] = updated_member
    return updated_member

@app.delete("/api/members/{member_id}")
async def delete_member(member_id: str):
    if member_id not in members_db:
        raise HTTPException(status_code=404, detail="Member not found")
    
    active_borrows = [r for r in borrow_records_db.values() 
                      if r["member_id"] == member_id and r["status"] == "borrowed"]
    if active_borrows:
        raise HTTPException(status_code=400, detail="Cannot delete member with active borrows")
    
    del members_db[member_id]
    return {"message": "Member deleted successfully"}

@app.get("/api/borrows", response_model=List[BorrowRecord])
async def get_borrows(status: Optional[str] = None):
    records = list(borrow_records_db.values())
    if status:
        records = [r for r in records if r["status"] == status]
    return records

@app.get("/api/borrows/member/{member_id}", response_model=List[BorrowRecord])
async def get_member_borrows(member_id: str):
    return [r for r in borrow_records_db.values() if r["member_id"] == member_id]

@app.post("/api/borrows", response_model=BorrowRecord)
async def create_borrow(borrow: BorrowCreate):
    if borrow.book_id not in books_db:
        raise HTTPException(status_code=404, detail="Book not found")
    if borrow.member_id not in members_db:
        raise HTTPException(status_code=404, detail="Member not found")
    
    book = books_db[borrow.book_id]
    if book["available_copies"] <= 0:
        raise HTTPException(status_code=400, detail="No copies available")
    
    borrow_id = str(uuid.uuid4())
    borrow_date = datetime.now()
    due_date = borrow_date + timedelta(days=14)
    
    new_borrow = {
        "id": borrow_id,
        "book_id": borrow.book_id,
        "member_id": borrow.member_id,
        "borrow_date": borrow_date.isoformat(),
        "due_date": due_date.isoformat(),
        "return_date": None,
        "status": "borrowed"
    }
    
    borrow_records_db[borrow_id] = new_borrow
    books_db[borrow.book_id]["available_copies"] -= 1
    
    return new_borrow

@app.put("/api/borrows/{borrow_id}/return")
async def return_book(borrow_id: str):
    if borrow_id not in borrow_records_db:
        raise HTTPException(status_code=404, detail="Borrow record not found")
    
    borrow = borrow_records_db[borrow_id]
    if borrow["status"] == "returned":
        raise HTTPException(status_code=400, detail="Book already returned")
    
    borrow["return_date"] = datetime.now().isoformat()
    borrow["status"] = "returned"
    
    books_db[borrow["book_id"]]["available_copies"] += 1
    
    return borrow

@app.get("/api/stats")
async def get_stats():
    total_books = len(books_db)
    total_members = len(members_db)
    active_borrows = len([r for r in borrow_records_db.values() if r["status"] == "borrowed"])
    total_borrows = len(borrow_records_db)
    
    return {
        "total_books": total_books,
        "total_members": total_members,
        "active_borrows": active_borrows,
        "total_borrows": total_borrows
    }
