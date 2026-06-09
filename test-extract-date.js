const extractDate = (dateStr) => {
  if (!dateStr) return null;
  if (dateStr.includes('T')) {
    return dateStr.split('T')[0];
  }
  if (dateStr.length > 10) {
    return dateStr.substring(0, 10);
  }
  return dateStr;
};

const testCases = [
  '2026-06-14T16:00:00.000Z',
  '2026-06-14 16:00:00',
  '2026-06-14',
  null,
  undefined,
  '',
];

console.log('Testing extractDate function:');
console.log('============================');
testCases.forEach(test => {
  const result = extractDate(test);
  console.log(`Input: '${test}' => Result: '${result}'`);
});

console.log('');
console.log('Error scenario test (original bug):');
console.log('==================================');
const bugDate = '2026-06-14T16:00:00.000Z';
console.log(`Original ISO date: ${bugDate}`);
console.log(`After extractDate: ${extractDate(bugDate)}`);
console.log(`MySQL DATE field will accept: ${extractDate(bugDate) === '2026-06-14' ? 'YES ✅' : 'NO ❌'}`);
