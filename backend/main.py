from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

# Database setup
SQLALCHEMY_DATABASE_URL = "sqlite:///./pregnancy_care.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Models
class UserProfile(Base):
    __tablename__ = "user_profile"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    age = Column(Integer)
    blood_group = Column(String)
    lmp_date = Column(String)
    due_date = Column(String)
    gravida = Column(Integer)
    para = Column(Integer)

class KickLog(Base):
    __tablename__ = "kick_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    count = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)

class ContractionLog(Base):
    __tablename__ = "contraction_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    duration = Column(Integer) # in seconds
    interval = Column(Integer) # in seconds
    timestamp = Column(DateTime, default=datetime.utcnow)

class WeightLog(Base):
    __tablename__ = "weight_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    weight = Column(Float)
    date = Column(String)

class FHRLog(Base):
    __tablename__ = "fhr_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    bpm = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)

class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    phone = Column(String)
    type = Column(String)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Pregnancy Care API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Pydantic Schemas
class UserProfileCreate(BaseModel):
    name: str
    age: int
    blood_group: str
    lmp_date: str
    due_date: str
    gravida: int
    para: int

class UserProfileResponse(UserProfileCreate):
    id: int
    class Config:
        orm_mode = True

class KickCreate(BaseModel):
    user_id: int = 1
    count: int

class ContractionCreate(BaseModel):
    user_id: int = 1
    duration: int
    interval: int

class WeightCreate(BaseModel):
    user_id: int = 1
    weight: float
    date: str

class FHRCreate(BaseModel):
    user_id: int = 1
    bpm: int

class ContactCreate(BaseModel):
    name: str
    phone: str
    type: str

# Endpoints
@app.post("/profile", response_model=UserProfileResponse)
def create_profile(profile: UserProfileCreate, db: Session = Depends(get_db)):
    db_profile = db.query(UserProfile).first()
    if db_profile:
        for key, value in profile.dict().items():
            setattr(db_profile, key, value)
    else:
        db_profile = UserProfile(**profile.dict())
        db.add(db_profile)
    db.commit()
    db.refresh(db_profile)
    return db_profile

@app.get("/profile", response_model=Optional[UserProfileResponse])
def get_profile(db: Session = Depends(get_db)):
    return db.query(UserProfile).first()

@app.post("/kicks")
def log_kick(kick: KickCreate, db: Session = Depends(get_db)):
    db_kick = KickLog(**kick.dict())
    db.add(db_kick)
    db.commit()
    return {"status": "success"}

@app.get("/kicks")
def get_kicks(db: Session = Depends(get_db)):
    return db.query(KickLog).order_by(KickLog.timestamp.desc()).all()

@app.post("/contractions")
def log_contraction(contraction: ContractionCreate, db: Session = Depends(get_db)):
    db_contraction = ContractionLog(**contraction.dict())
    db.add(db_contraction)
    db.commit()
    return {"status": "success"}

@app.get("/contractions")
def get_contractions(db: Session = Depends(get_db)):
    return db.query(ContractionLog).order_by(ContractionLog.timestamp.desc()).all()

@app.post("/weight")
def log_weight(weight: WeightCreate, db: Session = Depends(get_db)):
    db_weight = WeightLog(**weight.dict())
    db.add(db_weight)
    db.commit()
    return {"status": "success"}

@app.get("/weight")
def get_weight(db: Session = Depends(get_db)):
    return db.query(WeightLog).order_by(WeightLog.date).all()

@app.post("/fhr")
def log_fhr(fhr: FHRCreate, db: Session = Depends(get_db)):
    db_fhr = FHRLog(**fhr.dict())
    db.add(db_fhr)
    db.commit()
    return {"status": "success"}

@app.get("/fhr")
def get_fhr(db: Session = Depends(get_db)):
    return db.query(FHRLog).order_by(FHRLog.timestamp.desc()).all()

@app.post("/contacts")
def create_contact(contact: ContactCreate, db: Session = Depends(get_db)):
    db_contact = EmergencyContact(**contact.dict())
    db.add(db_contact)
    db.commit()
    return {"status": "success"}

@app.get("/contacts")
def get_contacts(db: Session = Depends(get_db)):
    return db.query(EmergencyContact).all()
