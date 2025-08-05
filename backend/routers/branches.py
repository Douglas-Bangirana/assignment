from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.user import User, UserRole
from models.branch import Branch
from schemas.branch import BranchCreate, BranchUpdate, BranchResponse
from utils.auth import get_current_user, require_admin

router = APIRouter()

@router.get("/", response_model=List[BranchResponse])
def get_branches(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Branch).filter(Branch.is_active == True)
    branches = query.offset(skip).limit(limit).all()
    return branches

@router.get("/{branch_id}", response_model=BranchResponse)
def get_branch(
    branch_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    branch = db.query(Branch).filter(Branch.id == branch_id).first()
    if not branch:
        raise HTTPException(status_code=404, detail="Branch not found")
    return branch

@router.post("/", response_model=BranchResponse)
def create_branch(
    branch: BranchCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    # Check if branch code already exists
    existing_branch = db.query(Branch).filter(Branch.code == branch.code).first()
    if existing_branch:
        raise HTTPException(status_code=400, detail="Branch code already exists")
    
    db_branch = Branch(**branch.dict())
    db.add(db_branch)
    db.commit()
    db.refresh(db_branch)
    return db_branch

@router.put("/{branch_id}", response_model=BranchResponse)
def update_branch(
    branch_id: int,
    branch_update: BranchUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    branch = db.query(Branch).filter(Branch.id == branch_id).first()
    if not branch:
        raise HTTPException(status_code=404, detail="Branch not found")
    
    # Check if new branch code already exists
    if branch_update.code and branch_update.code != branch.code:
        existing_branch = db.query(Branch).filter(Branch.code == branch_update.code).first()
        if existing_branch:
            raise HTTPException(status_code=400, detail="Branch code already exists")
    
    for field, value in branch_update.dict(exclude_unset=True).items():
        setattr(branch, field, value)
    
    db.commit()
    db.refresh(branch)
    return branch

@router.delete("/{branch_id}")
def delete_branch(
    branch_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    branch = db.query(Branch).filter(Branch.id == branch_id).first()
    if not branch:
        raise HTTPException(status_code=404, detail="Branch not found")
    
    # Soft delete - mark as inactive instead of actual deletion
    branch.is_active = False
    db.commit()
    
    return {"message": "Branch deactivated successfully"}