const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// Get user cart
router.get('/:userId', async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.params.userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    res.json(cart);
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Add item to cart
router.post('/:userId/items', async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const userId = req.params.userId;

    // Check if item already exists in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cart: { userId },
        productId
      }
    });

    if (existingItem) {
      // Update quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity }
      });

      return res.json(updatedItem);
    }

    // Add new item
    const cartItem = await prisma.cartItem.create({
      data: {
        cart: {
          connect: { userId }
        },
        productId,
        quantity
      },
      include: {
        product: true
      }
    });

    res.status(201).json(cartItem);
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update cart item quantity
router.put('/items/:itemId', async (req, res) => {
  try {
    const { quantity } = req.body;

    const cartItem = await prisma.cartItem.update({
      where: { id: req.params.itemId },
      data: { quantity },
      include: {
        product: true
      }
    });

    res.json(cartItem);
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Remove item from cart
router.delete('/items/:itemId', async (req, res) => {
  try {
    await prisma.cartItem.delete({
      where: { id: req.params.itemId }
    });

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Clear cart
router.delete('/:userId', async (req, res) => {
  try {
    await prisma.cartItem.deleteMany({
      where: {
        cart: { userId: req.params.userId }
      }
    });

    res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
