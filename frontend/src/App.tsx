import { useState, useEffect } from 'react'
import './App.css'
import { Book, BookOpen, Users, TrendingUp, Search, Plus, Calendar, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Book {
  id: string
  title: string
  author: string
  isbn: string
  category: string
  total_copies: number
  available_copies: number
  description?: string
  published_year?: number
}

interface Member {
  id: string
  name: string
  email: string
  phone: string
  membership_date: string
  active: boolean
}

interface BorrowRecord {
  id: string
  book_id: string
  member_id: string
  borrow_date: string
  due_date: string
  return_date?: string
  status: string
}

interface Stats {
  total_books: number
  total_members: number
  active_borrows: number
  total_borrows: number
}

function App() {
  const [books, setBooks] = useState<Book[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [borrows, setBorrows] = useState<BorrowRecord[]>([])
  const [stats, setStats] = useState<Stats>({ total_books: 0, total_members: 0, active_borrows: 0, total_borrows: 0 })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isAddBookOpen, setIsAddBookOpen] = useState(false)
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false)
  const [isBorrowBookOpen, setIsBorrowBookOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)

  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    total_copies: 1,
    description: '',
    published_year: new Date().getFullYear()
  })

  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: ''
  })

  const [borrowData, setBorrowData] = useState({
    book_id: '',
    member_id: ''
  })

  useEffect(() => {
    fetchBooks()
    fetchMembers()
    fetchBorrows()
    fetchStats()
  }, [])

  const fetchBooks = async () => {
    try {
      const response = await fetch(`${API_URL}/api/books`)
      const data = await response.json()
      setBooks(data)
    } catch (error) {
      console.error('Error fetching books:', error)
    }
  }

  const fetchMembers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/members`)
      const data = await response.json()
      setMembers(data)
    } catch (error) {
      console.error('Error fetching members:', error)
    }
  }

  const fetchBorrows = async () => {
    try {
      const response = await fetch(`${API_URL}/api/borrows`)
      const data = await response.json()
      setBorrows(data)
    } catch (error) {
      console.error('Error fetching borrows:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/stats`)
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const handleAddBook = async () => {
    try {
      const response = await fetch(`${API_URL}/api/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBook)
      })
      if (response.ok) {
        setIsAddBookOpen(false)
        setNewBook({
          title: '',
          author: '',
          isbn: '',
          category: '',
          total_copies: 1,
          description: '',
          published_year: new Date().getFullYear()
        })
        fetchBooks()
        fetchStats()
      }
    } catch (error) {
      console.error('Error adding book:', error)
    }
  }

  const handleAddMember = async () => {
    try {
      const response = await fetch(`${API_URL}/api/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMember)
      })
      if (response.ok) {
        setIsAddMemberOpen(false)
        setNewMember({ name: '', email: '', phone: '' })
        fetchMembers()
        fetchStats()
      }
    } catch (error) {
      console.error('Error adding member:', error)
    }
  }

  const handleBorrowBook = async () => {
    try {
      const response = await fetch(`${API_URL}/api/borrows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(borrowData)
      })
      if (response.ok) {
        setIsBorrowBookOpen(false)
        setBorrowData({ book_id: '', member_id: '' })
        fetchBooks()
        fetchBorrows()
        fetchStats()
      }
    } catch (error) {
      console.error('Error borrowing book:', error)
    }
  }

  const handleReturnBook = async (borrowId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/borrows/${borrowId}/return`, {
        method: 'PUT'
      })
      if (response.ok) {
        fetchBooks()
        fetchBorrows()
        fetchStats()
      }
    } catch (error) {
      console.error('Error returning book:', error)
    }
  }

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.isbn.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const categories = ['all', ...Array.from(new Set(books.map(b => b.category)))]

  const getBookById = (id: string) => books.find(b => b.id === id)
  const getMemberById = (id: string) => members.find(m => m.id === id)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <BookOpen className="w-10 h-10 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-800">Library Management System</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Books</CardTitle>
              <Book className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_books}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_members}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Borrows</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active_borrows}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_borrows}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="books" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="books">Books</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="borrows">Borrow Records</TabsTrigger>
          </TabsList>

          <TabsContent value="books" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>Book Catalog</CardTitle>
                    <CardDescription>Browse and manage library books</CardDescription>
                  </div>
                  <Dialog open={isAddBookOpen} onOpenChange={setIsAddBookOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Book
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Book</DialogTitle>
                        <DialogDescription>Enter the details of the new book</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="title">Title</Label>
                          <Input
                            id="title"
                            value={newBook.title}
                            onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="author">Author</Label>
                          <Input
                            id="author"
                            value={newBook.author}
                            onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="isbn">ISBN</Label>
                          <Input
                            id="isbn"
                            value={newBook.isbn}
                            onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="category">Category</Label>
                          <Input
                            id="category"
                            value={newBook.category}
                            onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="copies">Total Copies</Label>
                          <Input
                            id="copies"
                            type="number"
                            value={newBook.total_copies}
                            onChange={(e) => setNewBook({ ...newBook, total_copies: parseInt(e.target.value) })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="year">Published Year</Label>
                          <Input
                            id="year"
                            type="number"
                            value={newBook.published_year}
                            onChange={(e) => setNewBook({ ...newBook, published_year: parseInt(e.target.value) })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="description">Description</Label>
                          <Input
                            id="description"
                            value={newBook.description}
                            onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                          />
                        </div>
                        <Button onClick={handleAddBook} className="w-full">Add Book</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search books by title, author, or ISBN..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>
                          {cat === 'all' ? 'All Categories' : cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBooks.map(book => (
                    <Card key={book.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <CardTitle className="text-lg">{book.title}</CardTitle>
                        <CardDescription>{book.author}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">ISBN:</span>
                            <span className="text-sm font-mono">{book.isbn}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Category:</span>
                            <Badge variant="secondary">{book.category}</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Available:</span>
                            <span className="text-sm font-semibold">
                              {book.available_copies} / {book.total_copies}
                            </span>
                          </div>
                          {book.published_year && (
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Year:</span>
                              <span className="text-sm">{book.published_year}</span>
                            </div>
                          )}
                          {book.description && (
                            <p className="text-sm text-gray-600 mt-2">{book.description}</p>
                          )}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                className="w-full mt-4" 
                                variant="outline"
                                disabled={book.available_copies === 0}
                                onClick={() => {
                                  setSelectedBook(book)
                                  setBorrowData({ ...borrowData, book_id: book.id })
                                  setIsBorrowBookOpen(true)
                                }}
                              >
                                {book.available_copies === 0 ? 'Not Available' : 'Borrow Book'}
                              </Button>
                            </DialogTrigger>
                          </Dialog>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="members" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>Library Members</CardTitle>
                    <CardDescription>Manage library membership</CardDescription>
                  </div>
                  <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Member
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Member</DialogTitle>
                        <DialogDescription>Enter the details of the new member</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="name">Name</Label>
                          <Input
                            id="name"
                            value={newMember.name}
                            onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={newMember.email}
                            onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            value={newMember.phone}
                            onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                          />
                        </div>
                        <Button onClick={handleAddMember} className="w-full">Add Member</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {members.map(member => (
                    <Card key={member.id}>
                      <CardHeader>
                        <CardTitle className="text-lg">{member.name}</CardTitle>
                        <CardDescription>{member.email}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Phone:</span>
                            <span className="text-sm">{member.phone}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Member Since:</span>
                            <span className="text-sm">
                              {new Date(member.membership_date).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Status:</span>
                            <Badge variant={member.active ? "default" : "secondary"}>
                              {member.active ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="borrows" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Borrow Records</CardTitle>
                <CardDescription>Track book borrowing and returns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {borrows.map(borrow => {
                    const book = getBookById(borrow.book_id)
                    const member = getMemberById(borrow.member_id)
                    return (
                      <Card key={borrow.id}>
                        <CardContent className="pt-6">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{book?.title || 'Unknown Book'}</h3>
                              <p className="text-sm text-gray-600">by {book?.author || 'Unknown Author'}</p>
                              <p className="text-sm text-gray-600 mt-2">
                                Borrowed by: <span className="font-medium">{member?.name || 'Unknown Member'}</span>
                              </p>
                              <div className="flex flex-wrap gap-4 mt-2 text-sm">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>Borrowed: {new Date(borrow.borrow_date).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>Due: {new Date(borrow.due_date).toLocaleDateString()}</span>
                                </div>
                                {borrow.return_date && (
                                  <div className="flex items-center gap-1">
                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                    <span>Returned: {new Date(borrow.return_date).toLocaleDateString()}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={borrow.status === 'borrowed' ? 'default' : 'secondary'}>
                                {borrow.status}
                              </Badge>
                              {borrow.status === 'borrowed' && (
                                <Button onClick={() => handleReturnBook(borrow.id)} size="sm">
                                  Return Book
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                  {borrows.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No borrow records found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={isBorrowBookOpen} onOpenChange={setIsBorrowBookOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Borrow Book</DialogTitle>
            <DialogDescription>
              {selectedBook && `Borrowing: ${selectedBook.title} by ${selectedBook.author}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="member">Select Member</Label>
              <Select value={borrowData.member_id} onValueChange={(value) => setBorrowData({ ...borrowData, member_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a member" />
                </SelectTrigger>
                <SelectContent>
                  {members.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name} - {member.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleBorrowBook} className="w-full" disabled={!borrowData.member_id}>
              Confirm Borrow
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App
