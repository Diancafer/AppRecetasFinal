const bcrypt = require('bcryptjs');

async function testBcrypt() {
  console.log('🧪 ===== TESTING BCRYPT =====');
  
  const testPassword = 'Hola123.';
  
  try {
    console.log('1. 🔑 Probando HASHING...');
    const startTime = Date.now();
    const hash = await bcrypt.hash(testPassword, 10);
    const endTime = Date.now();
    
    console.log('   ✅ Hash generado correctamente');
    console.log('   📏 Longitud:', hash.length, 'caracteres');
    console.log('   ⏱️  Tiempo:', (endTime - startTime) + 'ms');
    console.log('   🔤 Formato:', hash.substring(0, 30) + '...');
    
    console.log('2. 🔐 Probando COMPARACIÓN CORRECTA...');
    const matchCorrect = await bcrypt.compare(testPassword, hash);
    console.log('   ✅ Contraseña correcta:', matchCorrect);
    
    console.log('3. 🔐 Probando COMPARACIÓN INCORRECTA...');
    const matchWrong = await bcrypt.compare('WrongPassword', hash);
    console.log('   ✅ Contraseña incorrecta:', !matchWrong);
    
    console.log('4. 🔄 Probando con hash existente de Pedro...');
    const pedroHash = '$2a$10$qXOzK41slnizqYkHPGJvF.IqXL0DlB7WeOIwlULL/rEoQ0Axn77P.';
    const matchPedro = await bcrypt.compare(testPassword, pedroHash);
    console.log('   ✅ Hash de Pedro con "Hola123.":', matchPedro);
    
    console.log('5. 🔄 Probando con hash existente de Santo...');
    const santoHash = '$2a$10$sjIRHWuKbsFeQd/XngVdSu2u6ieDfTviP5zcekE7EPtk3aoQ2rCp2';
    const matchSanto = await bcrypt.compare(testPassword, santoHash);
    console.log('   ✅ Hash de Santo con "Hola123.":', matchSanto);
    
    if (matchPedro || matchSanto) {
      console.log('🎉 ===== BCRYPT FUNCIONA - El problema es la contraseña =====');
      console.log('💡 La contraseña que usaste en el registro NO es "Hola123."');
    } else {
      console.log('🎉 ===== BCRYPT FUNCIONA CORRECTAMENTE =====');
    }
    
  } catch (error) {
    console.error('❌ ===== ERROR CON BCRYPT =====');
    console.error('   Mensaje:', error.message);
    console.error('   Stack:', error.stack);
  }
}

testBcrypt();