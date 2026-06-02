const PHONE_REGEX = /^1[3-9]\d{9}$/
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const ID_CARD_REGEX = /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/

export function validatePhone(phone: string): boolean {
  return PHONE_REGEX.test(phone)
}

export function validateEmail(email: string): boolean {
  return EMAIL_REGEX.test(email)
}

export function validateIdCard(idCard: string): boolean {
  if (!ID_CARD_REGEX.test(idCard)) {
    return false
  }
  
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']
  
  let sum = 0
  for (let i = 0; i < 17; i++) {
    sum += parseInt(idCard.charAt(i)) * weights[i]
  }
  
  const checkCode = checkCodes[sum % 11]
  const lastChar = idCard.charAt(17).toUpperCase()
  
  return checkCode === lastChar
}
