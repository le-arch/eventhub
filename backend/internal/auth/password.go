package auth

import (
    "golang.org/x/crypto/bcrypt"
)

// HashPassword hashes a plain text password using bcrypt
func HashPassword(password string) (string, error) {
    // Use default cost of 10
    bytes, err := bcrypt.GenerateFromPassword([]byte(password), 10) // Use 10 instead of bcrypt.DefaultCost
    if err != nil {
        return "", err
    }
    return string(bytes), nil
}

// CheckPasswordHash compares a password with its hash
func CheckPasswordHash(password, hash string) bool {
    err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
    return err == nil
}