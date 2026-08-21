from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import re

app = FastAPI(
    title="Cartly API",
    description="Python FastAPI backend serving NLP intent parsing and smart search for Cartly.",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CommandRequest(BaseModel):
    text: str

class NLPResult(BaseModel):
    intent: str
    product: Optional[str] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    priceMin: Optional[float] = None
    priceMax: Optional[float] = None
    budgetAmount: Optional[float] = None
    brand: Optional[str] = None
    rawText: str

# Simple mock dictionary for basic NLP processing in Python
HINDI_DICT = {
    'doodh': 'milk', 'dudh': 'milk', 'seb': 'apple', 'aam': 'mango',
    'pani': 'water', 'chawal': 'rice', 'atta': 'flour', 'tel': 'oil',
    'pyaz': 'onion', 'pyaaz': 'onion', 'tamatar': 'tomato', 'palak': 'spinach',
    'kela': 'banana', 'anda': 'egg', 'ande': 'egg', 'makhan': 'butter',
    'dahi': 'yogurt', 'namkeen': 'chips'
}

@app.get("/")
def read_root():
    return {"status": "online", "message": "Cartly Backend Server is running"}

@app.post("/api/parse", response_model=NLPResult)
def parse_command(request: CommandRequest):
    """
    Parses natural language commands to extract intents, products, quantities, and price filters.
    """
    text = request.text.lower().strip()
    
    # Translate basic Hinglish/Hindi tags to English
    for hindi_word, eng_word in HINDI_DICT.items():
        text = re.sub(rf"\b{hindi_word}\b", eng_word, text)
        
    result = NLPResult(intent="UNKNOWN", rawText=request.text)
    
    # Extract quantity and unit
    qty_unit_match = re.search(r"(\d+(?:\.\d+)?)\s*(bottle|packet|piece|kg|kilo|litre|liter|bag|carton|dozen|cup|tube|box|bar|bunch)s?\b", text)
    if qty_unit_match:
        result.quantity = float(qty_unit_match.group(1))
        result.unit = qty_unit_match.group(2)
    else:
        qty_match = re.search(r"\b(\d+(?:\.\d+)?)\b", text)
        if qty_match:
            result.quantity = float(qty_match.group(1))
            
    # Extract budget
    budget_match = re.search(r"\b(?:set|my)?\s*budget\s*(?:to|is)?\s*(?:₹|rs|rupees)?\s*(\d+)", text)
    if budget_match:
        result.budgetAmount = float(budget_match.group(1))
        result.intent = "SET_BUDGET"
        return result
        
    # Extract price range
    under_match = re.search(r"(?:under|below|less than|within)\s*₹?\s*(\d+)", text)
    if under_match:
        result.priceMax = float(under_match.group(1))
        result.intent = "FILTER_PRODUCTS"
        
    # Intent classification
    if "budget" in text and "set" in text:
        result.intent = "SET_BUDGET"
    elif any(x in text for x in ["alternative", "substitute", "instead of", "replacement", "replace"]):
        result.intent = "GET_SUBSTITUTES"
    elif any(x in text for x in ["clear", "empty"]) and any(y in text for y in ["list", "cart", "everything"]):
        result.intent = "CLEAR_LIST"
    elif any(x in text for x in ["remove", "delete", "take off", "take out", "don't need"]):
        result.intent = "REMOVE_ITEM"
    elif any(x in text for x in ["change", "update", "make", "set"]) and any(y in text for y in ["to", "quantity"]):
        result.intent = "UPDATE_QUANTITY"
    elif result.priceMax:
        result.intent = "FILTER_PRODUCTS"
    elif any(x in text for x in ["find", "search", "show", "look", "browse"]) and "list" not in text:
        result.intent = "SEARCH_PRODUCT"
    elif any(x in text for x in ["show", "open", "view", "what"]) and any(y in text for y in ["list", "cart"]):
        result.intent = "SHOW_LIST"
    elif any(x in text for x in ["add", "put", "buy", "need", "want", "remember", "get"]):
        result.intent = "ADD_ITEM"
        
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
