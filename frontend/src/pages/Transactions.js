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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Fab,
} from '@mui/material';
import {
  Add,
  Refresh,
  TrendingUp,
  TrendingDown,
  SwapHoriz,
} from '@mui/icons-material';
import { format } from 'date-fns';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const transactionTypes = [
  { value: 'purchase', label: 'Purchase', icon: <TrendingUp />, color: 'success' },
  { value: 'sale', label: 'Sale', icon: <TrendingDown />, color: 'error' },
  { value: 'transfer_out', label: 'Transfer Out', icon: <SwapHoriz />, color: 'warning' },
  { value: 'transfer_in', label: 'Transfer In', icon: <SwapHoriz />, color: 'info' },
  { value: 'adjustment', label: 'Adjustment', icon: <SwapHoriz />, color: 'default' },
  { value: 'return', label: 'Return', icon: <TrendingUp />, color: 'secondary' },
];

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    product_id: '',
    branch_id: '',
    transaction_type: 'purchase',
    quantity: '',
    unit_price: '',
    total_amount: '',
    reference_number: '',
    notes: '',
    batch_number: '',
    expiry_date: '',
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
    
    // Listen for real-time transaction updates
    const handleTransactionUpdate = (event) => {
      const newTransaction = event.detail;
      setTransactions(prev => [newTransaction, ...prev]);
      toast.info('New transaction recorded');
    };

    window.addEventListener('transactionUpdate', handleTransactionUpdate);
    
    return () => {
      window.removeEventListener('transactionUpdate', handleTransactionUpdate);
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [transactionsRes, productsRes, branchesRes] = await Promise.all([
        axios.get('/api/reports/transaction-history'),
        axios.get('/api/products/'),
        axios.get('/api/branches/'),
      ]);
      
      setTransactions(transactionsRes.data);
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
      const submitData = {
        ...formData,
        quantity: parseInt(formData.quantity),
        unit_price: formData.unit_price ? parseFloat(formData.unit_price) : null,
        total_amount: formData.total_amount ? parseFloat(formData.total_amount) : null,
        expiry_date: formData.expiry_date || null,
      };

      await axios.post('/api/inventory/transaction', submitData);
      toast.success('Transaction recorded successfully');
      
      setOpenDialog(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Transaction failed');
    }
  };

  const resetForm = () => {
    setFormData({
      product_id: '',
      branch_id: '',
      transaction_type: 'purchase',
      quantity: '',
      unit_price: '',
      total_amount: '',
      reference_number: '',
      notes: '',
      batch_number: '',
      expiry_date: '',
    });
  };

  const getTransactionTypeInfo = (type) => {
    return transactionTypes.find(t => t.value === type) || transactionTypes[0];
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Transactions</Typography>
        <Button
          startIcon={<Refresh />}
          onClick={fetchData}
        >
          Refresh
        </Button>
      </Box>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Product</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Unit Price</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell>Reference</TableCell>
                <TableCell>User</TableCell>
                <TableCell>Notes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((transaction) => {
                  const typeInfo = getTransactionTypeInfo(transaction.transaction_type);
                  return (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        {format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={typeInfo.label}
                          color={typeInfo.color}
                          size="small"
                          icon={typeInfo.icon}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {transaction.product_name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {transaction.sku}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          color={
                            ['sale', 'transfer_out'].includes(transaction.transaction_type)
                              ? 'error'
                              : 'success'
                          }
                        >
                          {['sale', 'transfer_out'].includes(transaction.transaction_type) ? '-' : '+'}
                          {transaction.quantity}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {transaction.unit_price ? `$${transaction.unit_price}` : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {transaction.total_amount ? `$${transaction.total_amount}` : 'N/A'}
                      </TableCell>
                      <TableCell>{transaction.reference_number || 'N/A'}</TableCell>
                      <TableCell>{transaction.user_name}</TableCell>
                      <TableCell>
                        {transaction.notes && (
                          <Typography variant="caption" title={transaction.notes}>
                            {transaction.notes.length > 30
                              ? `${transaction.notes.substring(0, 30)}...`
                              : transaction.notes
                            }
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={transactions.length}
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

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Record Transaction</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <Box display="flex" gap={2}>
              <TextField
                select
                label="Transaction Type"
                value={formData.transaction_type}
                onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value })}
                fullWidth
                required
              >
                {transactionTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </TextField>
              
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
            </Box>
            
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
            
            <Box display="flex" gap={2}>
              <TextField
                label="Quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                fullWidth
                required
              />
              
              <TextField
                label="Unit Price"
                type="number"
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                fullWidth
                inputProps={{ step: "0.01" }}
              />
              
              <TextField
                label="Total Amount"
                type="number"
                value={formData.total_amount}
                onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                fullWidth
                inputProps={{ step: "0.01" }}
              />
            </Box>
            
            <Box display="flex" gap={2}>
              <TextField
                label="Reference Number"
                value={formData.reference_number}
                onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                fullWidth
                placeholder="Invoice #, PO #, etc."
              />
              
              <TextField
                label="Batch Number"
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                fullWidth
              />
            </Box>
            
            <TextField
              label="Expiry Date"
              type="datetime-local"
              value={formData.expiry_date}
              onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            
            <TextField
              label="Notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              fullWidth
              multiline
              rows={2}
              placeholder="Additional notes or comments"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            Record Transaction
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Transactions;