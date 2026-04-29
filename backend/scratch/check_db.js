const { sequelize } = require('../src/models');

async function checkDatabase() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connection to MySQL has been established successfully.');

    const [tables] = await sequelize.query('SHOW TABLES');
    console.log('\n📊 Tables in Database:');
    tables.forEach(t => console.log(` - ${Object.values(t)[0]}`));

    console.log('\n📈 Row Counts:');
    const models = Object.keys(sequelize.models);
    for (const modelName of models) {
      const count = await sequelize.models[modelName].count();
      console.log(` - ${modelName}: ${count} rows`);
    }

  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  } finally {
    await sequelize.close();
  }
}

checkDatabase();
