import hashlib
import bcrypt


def hash_password(password: str) -> str:
    """
    Hash a password using SHA256 then bcrypt.
    
    The SHA256 pre-hashing ensures passwords longer than 72 bytes
    (bcrypt's limit) are handled correctly.
    """
    # Pre-hash with SHA256 to handle long passwords (bcrypt has 72 byte limit)
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    # bcrypt requires bytes, so encode the hex string
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password_hash.encode('utf-8'), salt).decode('utf-8')


def verify_password(password: str, hashed: str) -> bool:
    """
    Verify a password against a hashed value.
    
    The password is pre-hashed with SHA256 to match the hashing process.
    """
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    return bcrypt.checkpw(password_hash.encode('utf-8'), hashed.encode('utf-8'))
