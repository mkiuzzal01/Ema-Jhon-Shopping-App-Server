/**
 * Ema-John Shopping App Express & MongoDB REST API.
 */
const express = require('express');
const cors = require('cors');
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 5000;

// middleware
app.use(cors());
app.use(express.json({ limit: '100kb' }));

function buildProductQuery(queryParams) {
  const query = {};
  if (queryParams.category) {
    query.category = String(queryParams.category);
  }
  if (queryParams.search) {
    const escaped = String(queryParams.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.name = { $regex: escaped, $options: 'i' };
  }
  return query;
}



if (!process.env.DB_USER || !process.env.DB_PASS) {
  console.warn('Warning: DB_USER or DB_PASS environment variables are not set.');
}
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.rbychrh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const productCollection = client.db('Ema-jhonDB').collection('products');

    app.get('/products', async (req, res) => {
      try {
      const page = Math.max(0, parseInt(req.query.page, 10) || 0);
      const size = Math.min(100, Math.max(1, parseInt(req.query.size, 10) || 10));
        const query = buildProductQuery(req.query);
        const sortOption = req.query.sort === 'asc' ? { price: 1 } : req.query.sort === 'desc' ? { price: -1 } : {};
        const result = await productCollection.find(query)
        .sort(sortOption)
        .skip(page * size)
        .limit(size)
        .toArray();
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Failed to load products' });
      }
    });

    app.get('/products/:id', async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) {
          return res.status(400).send({ error: 'Invalid product id' });
        }
        const result = await productCollection.findOne({ _id: new ObjectId(req.params.id) });
        if (!result) {
          return res.status(404).send({ error: 'Product not found' });
        }
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Failed to load product' });
      }
    });

    app.get('/productsCount', async (req, res) => {
      try {
        const count = await productCollection.estimatedDocumentCount();
        res.send({ count });
      } catch (err) {
        res.status(500).send({ error: 'Failed to count products' });
      }
    });
    
    app.post('/productsById', async (req,res)=>{
      const ids = Array.isArray(req.body) ? req.body : [];
      if (!ids.length) {
        return res.send([]);
      }
      const validIds = ids.filter(id => ObjectId.isValid(id));
      if (!validIds.length) {
        return res.send([]);
      }
      const idsWithObjectId = validIds.map(id => new ObjectId(id));
      const query = {
        _id:{
          $in:idsWithObjectId
        }
      }
      try {
        const result = await productCollection.find(query).toArray();
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: 'Failed to fetch products by ID' });
      }
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/health', (req, res) => {
  res.send({ status: 'ok', service: 'ema-john-server' });
});

app.get('/', (req, res) =>{
    res.send('john is busy shopping')
})

app.listen(port, () =>{
    console.log(`ema john server is running on port: ${port}`);
})
