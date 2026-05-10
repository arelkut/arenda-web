from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date
from pydantic import BaseModel

from app.database import get_db
from app.models.models import BlogPost

router = APIRouter(prefix="/api/blog", tags=["blog"])

class BlogPostOut(BaseModel):
    id: int
    title: str
    excerpt: str
    category: str
    author: str
    date: date
    read_time: int
    image_url: str
    is_featured: bool

    class Config:
        from_attributes = True

class BlogPostDetailOut(BlogPostOut):
    content: str
    author_avatar: str | None = None


@router.get("/posts", response_model=List[BlogPostOut])
def get_blog_posts(db: Session = Depends(get_db)):
    posts = db.query(BlogPost).order_by(BlogPost.date.desc()).all()
    return posts


@router.get("/posts/{post_id}", response_model=BlogPostDetailOut)
def get_blog_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post