import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Typography,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Fab,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Refresh,
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    barcode: '',
    description: '',
    category: '',
    brand: '',
    unit_of_measure: 'pieces',
    cost_price: '',
    selling_price: '',
    minimum_stock_level: 10,
    maximum_stock_level: 1000,
    is_perishable: false,
    shelf_life_days: '',
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/products/');
      setProducts(response.data);
    } catch (error) {
      toast.error('Failed to load products');
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const submitData = {
        ...formData,
        cost_price: parseFloat(formData.cost_price),
        selling_price: parseFloat(formData.selling_price),
        minimum_stock_level: parseInt(formData.minimum_stock_level),
        maximum_stock_level: parseInt(formData.maximum_stock_level),
        shelf_life_days: formData.shelf_life_days ? parseInt(formData.shelf_life_days) : null,
      };

      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct.id}`, submitData);
        toast.success('Product updated successfully');
      } else {
        await axios.post('/api/products/', submitData);
        toast.success('Product added successfully');
      }
      
      setOpenDialog(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      barcode: product.barcode || '',
      description: product.description || '',
      category: product.category,
      brand: product.brand || '',
      unit_of_measure: product.unit_of_measure,
      cost_price: product.cost_price.toString(),
      selling_price: product.selling_price.toString(),
      minimum_stock_level: product.minimum_stock_level,
      maximum_stock_level: product.maximum_stock_level,
      is_perishable: product.is_perishable,
      shelf_life_days: product.shelf_life_days?.toString() || '',
    });
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/api/products/${id}`);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        toast.error(error.response?.data?.detail || 'Delete failed');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      sku: '',
      barcode: '',
      description: '',
      category: '',
      brand: '',
      unit_of_measure: 'pieces',
      cost_price: '',
      selling_price: '',
      minimum_stock_level: 10,
      maximum_stock_level: 1000,
      is_perishable: false,
      shelf_life_days: '',
    });
  };

  const canEdit = user?.role === 'admin' || user?.role === 'manager';
  const canDelete = user?.role === 'admin';

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Products</Typography>
        <Button
          startIcon={<Refresh />}
          onClick={fetchProducts}
        >
          Refresh
        </Button>
      </Box>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Brand</TableCell>
                <TableCell>Cost Price</TableCell>
                <TableCell>Selling Price</TableCell>
                <TableCell>Min Stock</TableCell>
                <TableCell>Max Stock</TableCell>
                <TableCell>Perishable</TableCell>
                <TableCell>Status</TableCell>
                {(canEdit || canDelete) && <TableCell>Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {products
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <Typography variant="subtitle2">{product.name}</Typography>
                      {product.description && (
                        <Typography variant="caption" color="textSecondary" display="block">
                          {product.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{product.sku}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{product.brand || 'N/A'}</TableCell>
                    <TableCell>${product.cost_price}</TableCell>
                    <TableCell>${product.selling_price}</TableCell>
                    <TableCell>{product.minimum_stock_level}</TableCell>
                    <TableCell>{product.maximum_stock_level}</TableCell>
                    <TableCell>
                      <Chip
                        label={product.is_perishable ? 'Yes' : 'No'}
                        color={product.is_perishable ? 'warning' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={product.is_active ? 'Active' : 'Inactive'}
                        color={product.is_active ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    {(canEdit || canDelete) && (
                      <TableCell>
                        <Box>
                          {canEdit && (
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(product)}
                              color="primary"
                            >
                              <Edit />
                            </IconButton>
                          )}
                          {canDelete && (
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(product.id)}
                              color="error"
                            >
                              <Delete />
                            </IconButton>
                          )}
                        </Box>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={products.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      {canEdit && (
        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setOpenDialog(true)}
        >
          <Add />
        </Fab>
      )}

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingProduct ? 'Edit Product' : 'Add Product'}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <Box display="flex" gap={2}>
              <TextField
                label="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                fullWidth
                required
              />
              <TextField
                label="SKU"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                fullWidth
                required
              />
            </Box>
            
            <Box display="flex" gap={2}>
              <TextField
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                fullWidth
                required
              />
              <TextField
                label="Brand"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                fullWidth
              />
            </Box>
            
            <TextField
              label="Barcode"
              value={formData.barcode}
              onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
              fullWidth
            />
            
            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            
            <Box display="flex" gap={2}>
              <TextField
                label="Unit of Measure"
                value={formData.unit_of_measure}
                onChange={(e) => setFormData({ ...formData, unit_of_measure: e.target.value })}
                fullWidth
              />
              <TextField
                label="Cost Price"
                type="number"
                value={formData.cost_price}
                onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                fullWidth
                required
                inputProps={{ step: "0.01" }}
              />
              <TextField
                label="Selling Price"
                type="number"
                value={formData.selling_price}
                onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                fullWidth
                required
                inputProps={{ step: "0.01" }}
              />
            </Box>
            
            <Box display="flex" gap={2}>
              <TextField
                label="Minimum Stock Level"
                type="number"
                value={formData.minimum_stock_level}
                onChange={(e) => setFormData({ ...formData, minimum_stock_level: e.target.value })}
                fullWidth
                required
              />
              <TextField
                label="Maximum Stock Level"
                type="number"
                value={formData.maximum_stock_level}
                onChange={(e) => setFormData({ ...formData, maximum_stock_level: e.target.value })}
                fullWidth
                required
              />
            </Box>
            
            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_perishable}
                  onChange={(e) => setFormData({ ...formData, is_perishable: e.target.checked })}
                />
              }
              label="Perishable Product"
            />
            
            {formData.is_perishable && (
              <TextField
                label="Shelf Life (Days)"
                type="number"
                value={formData.shelf_life_days}
                onChange={(e) => setFormData({ ...formData, shelf_life_days: e.target.value })}
                fullWidth
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingProduct ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Products;