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
  MenuItem,
  Alert,
  Fab,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Warning,
  CheckCircle,
  Error,
  Refresh,
} from '@mui/icons-material';
import { format } from 'date-fns';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    product_id: '',
    branch_id: '',
    quantity: '',
    batch_number: '',
    expiry_date: '',
    location: '',
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
    
    // Listen for real-time inventory updates
    const handleInventoryUpdate = (event) => {
      const updatedItem = event.detail;
      setInventory(prev => 
        prev.map(item => 
          item.id === updatedItem.id 
            ? { ...item, ...updatedItem }
            : item
        )
      );
      toast.info('Inventory updated in real-time');
    };

    window.addEventListener('inventoryUpdate', handleInventoryUpdate);
    
    return () => {
      window.removeEventListener('inventoryUpdate', handleInventoryUpdate);
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [inventoryRes, productsRes, branchesRes] = await Promise.all([
        axios.get('/api/inventory/'),
        axios.get('/api/products/'),
        axios.get('/api/branches/'),
      ]);
      
      setInventory(inventoryRes.data);
      setProducts(productsRes.data);
      setBranches(branchesRes.data);
    } catch (error) {
      toast.error('Failed to load data');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      if (editingItem) {
        await axios.put(`/api/inventory/${editingItem.id}`, formData);
        toast.success('Inventory item updated successfully');
      } else {
        await axios.post('/api/inventory/', formData);
        toast.success('Inventory item added successfully');
      }
      
      setOpenDialog(false);
      setEditingItem(null);
      setFormData({
        product_id: '',
        branch_id: '',
        quantity: '',
        batch_number: '',
        expiry_date: '',
        location: '',
      });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      product_id: item.product_id,
      branch_id: item.branch_id,
      quantity: item.quantity,
      batch_number: item.batch_number || '',
      expiry_date: item.expiry_date || '',
      location: item.location || '',
    });
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      try {
        await axios.delete(`/api/inventory/${id}`);
        toast.success('Inventory item deleted successfully');
        fetchData();
      } catch (error) {
        toast.error(error.response?.data?.detail || 'Delete failed');
      }
    }
  };

  const getStatusChip = (item) => {
    if (item.is_expired) {
      return <Chip label="Expired" color="error" size="small" icon={<Error />} />;
    }
    if (item.is_low_stock) {
      return <Chip label="Low Stock" color="warning" size="small" icon={<Warning />} />;
    }
    return <Chip label="Normal" color="success" size="small" icon={<CheckCircle />} />;
  };

  const canEdit = user?.role === 'admin' || user?.role === 'manager';
  const canDelete = user?.role === 'admin' || user?.role === 'manager';

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Inventory Management</Typography>
        <Box>
          <Button
            startIcon={<Refresh />}
            onClick={fetchData}
            sx={{ mr: 2 }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Branch</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Available</TableCell>
                <TableCell>Batch</TableCell>
                <TableCell>Expiry Date</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Updated</TableCell>
                {(canEdit || canDelete) && <TableCell>Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {inventory
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {products.find(p => p.id === item.product_id)?.name || 'Unknown'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {products.find(p => p.id === item.product_id)?.sku || 'N/A'}
                    </TableCell>
                    <TableCell>
                      {branches.find(b => b.id === item.branch_id)?.name || 'Unknown'}
                    </TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{item.available_quantity}</TableCell>
                    <TableCell>{item.batch_number || 'N/A'}</TableCell>
                    <TableCell>
                      {item.expiry_date 
                        ? format(new Date(item.expiry_date), 'MMM dd, yyyy')
                        : 'N/A'
                      }
                    </TableCell>
                    <TableCell>{item.location || 'N/A'}</TableCell>
                    <TableCell>{getStatusChip(item)}</TableCell>
                    <TableCell>
                      {format(new Date(item.last_updated), 'MMM dd, yyyy HH:mm')}
                    </TableCell>
                    {(canEdit || canDelete) && (
                      <TableCell>
                        <Box>
                          {canEdit && (
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(item)}
                              color="primary"
                            >
                              <Edit />
                            </IconButton>
                          )}
                          {canDelete && (
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(item.id)}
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
          count={inventory.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => setOpenDialog(true)}
      >
        <Add />
      </Fab>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField
              select
              label="Product"
              value={formData.product_id}
              onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
              fullWidth
              required
            >
              {products.map((product) => (
                <MenuItem key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </MenuItem>
              ))}
            </TextField>
            
            {user?.role === 'admin' && (
              <TextField
                select
                label="Branch"
                value={formData.branch_id}
                onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
                fullWidth
                required
              >
                {branches.map((branch) => (
                  <MenuItem key={branch.id} value={branch.id}>
                    {branch.name} ({branch.code})
                  </MenuItem>
                ))}
              </TextField>
            )}
            
            <TextField
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              fullWidth
              required
            />
            
            <TextField
              label="Batch Number"
              value={formData.batch_number}
              onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
              fullWidth
            />
            
            <TextField
              label="Expiry Date"
              type="date"
              value={formData.expiry_date}
              onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            
            <TextField
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              fullWidth
              placeholder="e.g., Warehouse A, Shelf 1"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingItem ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Inventory;