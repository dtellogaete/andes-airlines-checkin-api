/* Import */
const express = require('express');

/* Middelwares */
const middlewares = require('./middlewares');

/*Import queries */
const { getFlight,    
        getPassengersByFlight,  
        getSeatsBtAirplane,
        } = require('./db');

/* Create app */

const app = express();
app.use(middlewares);

/* PORT */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running in port: ${PORT}`);
});

/* Routes */
app.get('/flight/:id', async (req, res) => {
  try {
    const flightId = req.params.id;
    const flight = await getFlight(flightId);

    if (!flight) {
      return res.status(404).json({ code: 404, data: {} });
    }

    res.json({
      code: 200,
      data: {
        flightId: flight.flight_id,
        takeoffDateTime: flight.takeoff_date_time,
        takeoffAirport: flight.takeoff_airport,
        landingDateTime: flight.landing_date_time,
        landingAirport: flight.landing_airport,
        airplaneId: flight.airplane_id
      }
    });
  } catch (error) {
    console.error('Error fetching flight:', error);
    res.status(400).json({ code: 400, errors: 'could not connect to db' });
  }
});




app.get('/flights/:id/passengers', async (req, res) => {
  try {
    const flightId = req.params.id;
    const passengers = await getPassengersByFlight(flightId);

    if (!passengers || passengers.length === 0) {
      return res.status(404).json({ code: 404, data: [] });
    }

    res.json({
      code: 200,
      data: passengers.map(p => ({
        passengerId: p.passenger_id,
        name: p.name,
        dni: p.dni,
        age: p.age,
        country: p.country,
        boardingPassId: p.boarding_pass_id,
        seatTypeId: p.seat_type_id,
        seatId: p.seat_id
      }))
    });
  } catch (error) {
    console.error('Error fetching passengers:', error);
    res.status(400).json({ code: 400, errors: 'could not connect to db' });
  }
});

app.get('/airplane/:id/seats', async (req, res) => {
  try {
    const airplaneId = req.params.id;
    const seats = await getSeatsBtAirplane(airplaneId); 
    if (!seats || seats.length === 0) {
        return res.status(404).json({ code: 404, data: [] });
    }

    res.json({
      code: 200,
      data: seats.map(s => ({
        seatId: s.seat_id,
        seatTypeId: s.seat_type_id,
        row: s.row,
        column: s.column
      }))
    });
  } catch (error) {
    console.error('Error fetching seats:', error);
    res.status(400).json({ code: 400, errors: 'could not connect to db' });
  } 
});

