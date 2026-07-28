import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, X, Bold, Italic, Underline, List, Link as LinkIcon, Loader2, Trash2, Edit, ArrowLeft
} from 'lucide-react';
import Image from 'next/image';

export default function ProductManagement() {
  const fileInputRef = useRef(null);

  // --- VIEW STATE ---
  const [view, setView] = useState('list'); // 'list' | 'form'
  const [products, setProducts] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(true);

  // --- FORM STATE ---
  const [editId, setEditId] = useState(null);
<<<<<<< HEAD
=======
  const [originalData, setOriginalData] = useState(null); // Used to track changes for PUT
>>>>>>> 2b82d4d (push)
  
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    shortDescription: '',
    fullDescription: '',
    price: '',
    discountPrice: '',
    categoryId: '', 
  });

  const [categories, setCategories] = useState([]);
  const [localImages, setLocalImages] = useState([]); // Array of { file, preview, isExisting, url }
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [sizeInput, setSizeInput] = useState('');
  const [colorInput, setColorInput] = useState('#000000');

  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  // --- FETCH PRODUCTS (List) ---
  const fetchProducts = async () => {
    setIsLoadingList(true);
    try {
      const response = await fetch('/api/admin/products');
      if (response.ok) {
        const result = await response.json();
<<<<<<< HEAD
        if (result.success && result.data && result.data.data) {
          setProducts(result.data.data);
        } else if (result.success && Array.isArray(result.data)) {
          setProducts(result.data);
=======
        // Matching your provided API response structure
        if (result.success && result.data && result.data.data) {
          setProducts(result.data.data);
>>>>>>> 2b82d4d (push)
        }
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setIsLoadingList(false);
    }
  };

  // --- FETCH CATEGORIES ---
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/admin/categories?page=1&limit=50');
      if (response.ok) {
        const result = await response.json();
        let fetchedArray = [];
        if (Array.isArray(result)) fetchedArray = result;
        else if (result?.data?.data) fetchedArray = result.data.data;
        else if (result?.categories) fetchedArray = result.categories;
        else if (result?.data) fetchedArray = result.data;
        setCategories(fetchedArray);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // --- DELETE PRODUCT ---
  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    
    try {
      const response = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setProducts((prev) => prev.filter(p => p.id !== id));
      } else {
        alert("Failed to delete product");
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  // --- OPEN FORM FOR ADDING ---
  const handleAddClick = () => {
    setEditId(null);
<<<<<<< HEAD
=======
    setOriginalData(null);
>>>>>>> 2b82d4d (push)
    setFormData({ name: '', sku: '', shortDescription: '', fullDescription: '', price: '', discountPrice: '', categoryId: '' });
    setLocalImages([]);
    setColors([]);
    setSizes([]);
    setView('form');
  };

  // --- OPEN FORM FOR EDITING (Auto-fill) ---
  const handleEditClick = async (id) => {
    setView('form');
    setEditId(id);
    setUploadProgress('Loading product data...');
    setIsSaving(true);

    try {
      const response = await fetch(`/api/admin/products/${id}`);
      if (response.ok) {
        const product = await response.json();
<<<<<<< HEAD
        const data = product.data || product;

=======
        const data = product.data || product; // Adjust based on your single-GET API structure

        // Populate Form Data
>>>>>>> 2b82d4d (push)
        const mappedFormData = {
          name: data.name || '',
          sku: data.sku || '',
          shortDescription: data.shortDescription || '',
          fullDescription: data.fullDescription || '',
          price: data.price || '',
          discountPrice: data.discountPrice || '',
          categoryId: data.categoryId || '',
        };
        
        setFormData(mappedFormData);
        setColors(data.colors || []);
        setSizes(data.sizes || []);


        // Map existing images from API (e.g., /uploads/filename.jpg)

        // Map existing images so they show up in the preview grid

        const mappedImages = (data.images || []).map(url => ({
          isExisting: true,
          preview: url,
          url: url
        }));
        setLocalImages(mappedImages);


        // Save original data to diff later
        setOriginalData({
          ...mappedFormData,
          colors: data.colors || [],
          sizes: data.sizes || [],
          images: data.images || []
        });

      }
    } catch (error) {
      console.error('Failed to fetch product details:', error);
      alert('Failed to load product data.');
      setView('list');
    } finally {
      setIsSaving(false);
      setUploadProgress('');
    }
  };

  // --- FORM HANDLERS ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSizeKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (sizeInput.trim() && !sizes.includes(sizeInput.trim())) {
        setSizes([...sizes, sizeInput.trim()]);
      }
      setSizeInput('');
    }
  };
  const removeSize = (sizeToRemove) => setSizes((prev) => prev.filter((size) => size !== sizeToRemove));

  const handleAddColor = () => {
    if (!colors.includes(colorInput)) setColors([...colors, colorInput]);
  };
  const removeColor = (colorToRemove) => setColors((prev) => prev.filter((c) => c !== colorToRemove));

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (localImages.length + files.length > 8) {
      alert('You can only upload up to 8 images.');
      return;
    }
    const newImages = files.map(file => ({ file, preview: URL.createObjectURL(file), isExisting: false }));
    setLocalImages(prev => [...prev, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  const removeImage = (indexToRemove) => setLocalImages((prev) => prev.filter((_, index) => index !== indexToRemove));


  const handleSaveProduct = async () => {
    if (!formData.name || !formData.categoryId || !formData.price) {
      alert('Please fill the required fields: Name, Category, and Price.');
      return;
    }

    setIsSaving(true);

    setUploadProgress(editId ? 'Updating product...' : 'Saving product...');
    
    try {
      const dataToSend = new FormData();

      // Append basic text fields
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined) {
          dataToSend.append(key, formData[key]);

    setUploadProgress('Uploading images...');
    
    try {
      // 1. Upload only NEW images to Cloudinary
      const finalImageUrls = [];
      for (let i = 0; i < localImages.length; i++) {
        const item = localImages[i];
        if (item.isExisting) {
          finalImageUrls.push(item.url);
        } else {
          const uploadData = new FormData();
          uploadData.append('file', item.file);
          uploadData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET);

          const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: uploadData });
          const data = await res.json();
          if (data.secure_url) finalImageUrls.push(data.secure_url);
          else throw new Error('Image upload failed');

        }
      });

      // Append arrays as JSON strings
      dataToSend.append('colors', JSON.stringify(colors));
      dataToSend.append('sizes', JSON.stringify(sizes));

      // Append existing images so backend knows which ones to keep
      const existingImagesUrls = localImages
        .filter(item => item.isExisting)
        .map(item => item.url);
      
      dataToSend.append('existingImages', JSON.stringify(existingImagesUrls));

      // Append only new image files
      localImages.forEach(item => {
        if (!item.isExisting && item.file) {
          dataToSend.append('images', item.file);
        }
      });

      let endpoint = '/api/admin/products';
      let method = 'POST';

      if (editId) {
        method = 'PUT';
        endpoint = `/api/admin/products/${editId}`;
      }

      const response = await fetch(endpoint, {
        method: method,
        body: dataToSend, // Browser automatically sets multipart/form-data headers

      setUploadProgress('Saving product details...');

      let payload = {};
      let endpoint = '/api/admin/products';
      let method = 'POST';

      if (editId && originalData) {
        // --- PUT: Only send changed data ---
        method = 'PUT';
        endpoint = `/api/admin/products/${editId}`;

        // Compare text/number fields
        Object.keys(formData).forEach(key => {
          if (String(formData[key]) !== String(originalData[key])) {
            payload[key] = key.includes('Price') || key === 'categoryId' ? Number(formData[key]) : formData[key];
          }
        });

        // Compare arrays
        if (JSON.stringify(colors) !== JSON.stringify(originalData.colors)) payload.colors = colors;
        if (JSON.stringify(sizes) !== JSON.stringify(originalData.sizes)) payload.sizes = sizes;
        if (JSON.stringify(finalImageUrls) !== JSON.stringify(originalData.images)) payload.images = finalImageUrls;

        if (Object.keys(payload).length === 0) {
          alert("No changes detected.");
          setIsSaving(false);
          setUploadProgress('');
          return;
        }
      } else {
        // --- POST: Send everything ---
        payload = {
          ...formData,
          price: Number(formData.price),
          discountPrice: formData.discountPrice ? Number(formData.discountPrice) : null,
          categoryId: Number(formData.categoryId),
          images: finalImageUrls,
          colors: colors,
          sizes: sizes,
        };
      }

      // 2. Submit to Backend
      const response = await fetch(endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },

      });

      if (response.ok) {
        alert(`Product ${editId ? 'updated' : 'saved'} successfully!`);

        fetchProducts();

        fetchProducts(); // Refresh list
        setView('list'); // Go back to list view

      } else {
        const errorData = await response.json();
        alert(`Failed to save: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Submission Error:', error);
      alert('An error occurred during submission.');
    } finally {
      setIsSaving(false);
      setUploadProgress('');
    }
  };

  // ==========================================
  // RENDER: LIST VIEW
  // ==========================================
  if (view === 'list') {
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Products</h1>
            <p className="text-sm text-gray-500">Manage your store products</p>
          </div>
          <button onClick={handleAddClick} className="px-5 py-2.5 bg-black text-white font-medium rounded-lg flex items-center gap-2 hover:bg-gray-800">
            <Plus size={18} /> Add Product
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {isLoadingList ? (
            <div className="p-10 text-center text-gray-500"><Loader2 className="animate-spin mx-auto mb-2" size={24} /> Loading...</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Image</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 && (
                  <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No products found.</td></tr>
                )}
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="w-12 h-12 relative rounded-md border border-gray-200 overflow-hidden bg-white">
                        {product.image && <Image src={product.image} alt={product.name} fill className="object-cover" />}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
                    <td className="px-4 py-3 text-gray-600">{product.categoryName || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={product.discountPrice ? 'line-through text-gray-400 text-xs mr-2' : ''}>₹{product.price}</span>
                      {product.discountPrice && <span className="font-semibold text-black">₹{product.discountPrice}</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleEditClick(product.id)} className="p-2 text-gray-500 hover:text-black hover:bg-gray-100 rounded-lg transition-colors">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: FORM VIEW (Add/Edit)
  // ==========================================
  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <button onClick={() => setView('list')} className="text-xs text-gray-500 mb-2 flex items-center gap-1 hover:text-black">
            <ArrowLeft size={12} /> Back to Products
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{editId ? 'Edit Product' : 'Add Product'}</h1>
          <p className="text-sm text-gray-500 mt-1">{editId ? 'Update product details' : 'Add a new product to your store'}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setView('list')} className="px-5 py-2.5 border border-gray-300 bg-white text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleSaveProduct} disabled={isSaving} className="px-5 py-2.5 bg-black text-white font-medium rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-400 flex items-center gap-2">
            {isSaving && <Loader2 size={16} className="animate-spin" />}
            {isSaving ? uploadProgress || 'Processing...' : (editId ? 'Update Product' : 'Save Product')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* --- LEFT COLUMN --- */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Images */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <h2 className="font-bold text-gray-900">Product Images</h2>
              <span className="text-xs font-semibold text-gray-500">{localImages.length} / 8</span>
            </div>
            <p className="text-xs text-gray-500 mb-4">Upload up to 8 images.</p>
            
            <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageSelect} />

            <div className="flex flex-wrap gap-4">
              {localImages.map((item, index) => (
                <div key={index} className="relative w-24 h-24 border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden">
                  <Image src={item.preview} alt={`Preview ${index}`} fill className="object-cover" />
                  <button onClick={() => removeImage(index)} disabled={isSaving} className="absolute top-1 right-1 w-5 h-5 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-red-500 shadow-sm z-10 disabled:opacity-50">
                    <X size={12} />
                  </button>
                </div>
              ))}
              {localImages.length < 8 && (
                <button onClick={() => fileInputRef.current?.click()} disabled={isSaving} className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-500 hover:border-black hover:text-black transition-colors bg-gray-50 disabled:opacity-50">
                  <Plus size={20} className="mb-1" />
                  <span className="text-xs font-medium">Add Image</span>
                </button>
              )}
            </div>
          </div>

          {/* Basic Info */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Basic Information</h2>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Product Name <span className="text-red-500">*</span></label>
                <input name="name" value={formData.name} onChange={handleChange} type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">SKU</label>
                <input name="sku" value={formData.sku} onChange={handleChange} type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Short Description</label>
              <textarea name="shortDescription" value={formData.shortDescription} onChange={handleChange} rows="2" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-black outline-none resize-none"></textarea>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Full Description</label>
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-200 bg-gray-50 text-gray-600">
                  <button type="button" className="p-1 hover:bg-gray-200 rounded"><Bold size={16} /></button>
                  <button type="button" className="p-1 hover:bg-gray-200 rounded"><Italic size={16} /></button>
                  <button type="button" className="p-1 hover:bg-gray-200 rounded"><Underline size={16} /></button>
                  <div className="w-px h-4 bg-gray-300 mx-1"></div>
                  <button type="button" className="p-1 hover:bg-gray-200 rounded"><List size={16} /></button>
                  <div className="w-px h-4 bg-gray-300 mx-1"></div>
                  <button type="button" className="p-1 hover:bg-gray-200 rounded"><LinkIcon size={16} /></button>
                </div>
                <textarea name="fullDescription" value={formData.fullDescription} onChange={handleChange} rows="6" className="w-full px-3 py-3 text-sm focus:outline-none resize-none leading-relaxed"></textarea>
              </div>
            </div>

            <div className="mb-2 w-full sm:w-1/2 pr-0 sm:pr-2">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Category <span className="text-red-500">*</span></label>
              <select name="categoryId" value={formData.categoryId} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-black outline-none bg-white">
                <option value="" disabled>Select a Category</option>
                {categories.map((cat) => (
                  <option key={cat.id || cat._id} value={cat.id || cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* --- RIGHT COLUMN --- */}
        <div className="flex flex-col gap-6">
          
          {/* Pricing */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Pricing</h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Price (₹) <span className="text-red-500">*</span></label>
                <input name="price" value={formData.price} onChange={handleChange} type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">Discount Price (₹)</label>
                <input name="discountPrice" value={formData.discountPrice} onChange={handleChange} type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
            </div>
          </div>

          {/* Product Options */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Product Options</h2>
            
            {/* Colors */}
            <div className="mb-6">
              <label className="block text-xs font-medium text-gray-700 mb-2">Select Color</label>
              <div className="flex items-center gap-3 mb-3">
                <input type="color" value={colorInput} onChange={(e) => setColorInput(e.target.value)} className="w-10 h-10 p-0 border-0 rounded cursor-pointer" />

                <button type="button" onClick={handleAddColor} className="bg-black text-white px-4 py-2 text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors">

                <button onClick={handleAddColor} className="bg-black text-white px-4 py-2 text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors">

                  Add Color
                </button>
              </div>
              
              <div className="flex flex-wrap gap-3">
                {colors.map((color, index) => (
                  <div key={index} className="relative group">
                    <div className="w-8 h-8 rounded-full border border-gray-300 shadow-sm" style={{ backgroundColor: color }}></div>

                    <button type="button" onClick={() => removeColor(color)} className="absolute -top-2 -right-2 w-4 h-4 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">

                    <button onClick={() => removeColor(color)} className="absolute -top-2 -right-2 w-4 h-4 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">

                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
              {colors.length === 0 && <p className="text-[10px] text-gray-400 mt-2">No colors added yet.</p>}
            </div>
            
            {/* Sizes */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Add Size</label>
              <input type="text" value={sizeInput} onChange={(e) => setSizeInput(e.target.value)} onKeyDown={handleSizeKeyDown} placeholder="Type size & press Enter" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-black outline-none mb-3" />

              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <span key={size} className="flex items-center gap-1 bg-gray-100 border border-gray-200 px-2 py-1 rounded-md text-xs text-gray-700">
                    {size} <X onClick={() => removeSize(size)} size={12} className="text-gray-400 hover:text-black cursor-pointer"/>
                  </span>
                ))}
              </div>
              {sizes.length === 0 && <p className="text-[10px] text-gray-400 mt-1">No sizes added yet.</p>}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}