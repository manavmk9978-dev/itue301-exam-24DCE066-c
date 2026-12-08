const events = require('../events/appointmentEvents');
events.on('appointment-booked', async (details) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${details.appointmentNo}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${new Date().toISOString()} ${details.appointmentNo}`);
  } catch (error) {
    console.error('[REMINDER] failed', error.message);
  }
});
