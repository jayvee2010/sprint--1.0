import 'package:flutter/material.dart';
import '../data/data_repository.dart';
import '../models/models.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import '../widgets/shared_widgets.dart';

class AddBookingScreen extends StatefulWidget {
  const AddBookingScreen({super.key});

  @override
  State<AddBookingScreen> createState() => _AddBookingScreenState();
}

class _AddBookingScreenState extends State<AddBookingScreen> {
  final _formKey = GlobalKey<FormState>();

  // Form Fields State
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _priceController = TextEditingController();

  Court _selectedCourt = DataRepository.courts.first;
  DateTime _selectedDate = DateTime.now();
  int _selectedHour = 18; // default 6 PM
  String _selectedSource = 'Offline'; // default Offline/Call
  bool _isPaid = true;
  String _selectedMethod = 'UPI';

  // Booking sources
  final List<String> _bookingSources = const [
    'Offline',
    'Playo',
    'Hudle',
    'KheloMore',
    'Website / App'
  ];

  // Payment methods
  final List<String> _paymentMethods = const [
    'UPI',
    'Cash',
    'Card',
    'Net Banking'
  ];

  // Helper to format hour integer
  String _formatHour(int h) {
    final suffix = h >= 12 ? 'PM' : 'AM';
    final displayHour = h > 12 ? h - 12 : (h == 0 ? 12 : h);
    return '$displayHour:00 $suffix';
  }

  // Pre-load / Auto-update price estimate
  void _updatePriceEstimate() {
    final hour = _selectedHour;
    final court = _selectedCourt;
    final isPeak = (hour >= 17 && hour <= 21) || (hour >= 6 && hour <= 9);
    final basePrice = court.sport == Sport.football ? 1400.0 : 700.0;
    final estimatedPrice = isPeak ? basePrice * 1.4 : basePrice;

    setState(() {
      _priceController.text = estimatedPrice.round().toString();
    });
  }

  @override
  void initState() {
    super.initState();
    _updatePriceEstimate();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _priceController.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime.now().subtract(const Duration(days: 30)),
      lastDate: DateTime.now().add(const Duration(days: 90)),
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: const ColorScheme.dark(
              primary: SprintColors.primary,
              onPrimary: Colors.black,
              surface: SprintColors.surface,
              onSurface: SprintColors.textPrimary,
            ),
          ),
          child: child!,
        );
      },
    );

    if (picked != null) {
      setState(() {
        _selectedDate = picked;
      });
    }
  }

  void _saveBooking() {
    if (!_formKey.currentState!.validate()) return;

    final playerName = _nameController.text.trim();
    final phone = _phoneController.text.trim();
    final price = double.tryParse(_priceController.text.trim()) ?? 0.0;

    // Call MockData static transaction updater to append state
    DataRepository.addBooking(
      playerName: playerName,
      phone: phone,
      court: _selectedCourt,
      hour: _selectedHour,
      source: _selectedSource,
      price: price,
      isPaid: _isPaid,
      paymentMethod: _selectedMethod,
    );

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Booking added successfully for $playerName!'),
        backgroundColor: SprintColors.primary,
      ),
    );

    // Pop screen to return to app shell
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.of(context).size.width >= 900;

    return Scaffold(
      backgroundColor: SprintColors.background,
      appBar: AppBar(
        backgroundColor: SprintColors.surface,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: SprintColors.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Add turf booking',
          style: SprintTextStyles.headlineMedium.copyWith(fontSize: 20, color: SprintColors.textPrimary),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(SprintSpacing.lg),
        child: Center(
          child: Container(
            constraints: BoxConstraints(maxWidth: wide ? 600 : double.infinity),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SectionHeader(
                    title: 'New court reservation',
                    subtitle: 'Fill player details and select slot timings below',
                  ),
                  const SizedBox(height: SprintSpacing.lg),

                  // 1. Customer Information Card
                  SprintCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Customer details', style: SprintTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.bold)),
                        const SizedBox(height: SprintSpacing.md),
                        // Name
                        const Text('Customer Name', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: _nameController,
                          style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary),
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return 'Please enter customer name';
                            }
                            return null;
                          },
                          decoration: _inputDecoration('e.g. Rohan Mehta'),
                        ),
                        const SizedBox(height: 12),
                        // Phone
                        const Text('Phone Number', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: _phoneController,
                          keyboardType: TextInputType.phone,
                          style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary),
                          decoration: _inputDecoration('e.g. +91 98765 43210'),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: SprintSpacing.lg),

                  // 2. Slot details card
                  SprintCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Slot & timing selection', style: SprintTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.bold)),
                        const SizedBox(height: SprintSpacing.md),

                        // Court Selection Dropdown
                        const Text('Select Court', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                        const SizedBox(height: 6),
                        DropdownButtonFormField<Court>(
                          initialValue: _selectedCourt,
                          dropdownColor: SprintColors.surface,
                          style: const TextStyle(color: SprintColors.textPrimary, fontSize: 13),
                          decoration: _dropdownDecoration(),
                          items: [
                            for (final court in DataRepository.courts)
                              DropdownMenuItem(
                                value: court,
                                child: Text('${court.name} (${court.sport.label})'),
                              ),
                          ],
                          onChanged: (val) {
                            if (val != null) {
                              setState(() {
                                _selectedCourt = val;
                              });
                              _updatePriceEstimate();
                            }
                          },
                        ),
                        const SizedBox(height: 12),

                        // Date & Time selection row
                        Row(
                          children: [
                            // Date
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('Booking Date', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                                  const SizedBox(height: 6),
                                  InkWell(
                                    onTap: _pickDate,
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                                      decoration: BoxDecoration(
                                        color: SprintColors.surfaceRaised,
                                        borderRadius: BorderRadius.circular(8),
                                        border: Border.all(color: SprintColors.border),
                                      ),
                                      child: Row(
                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                        children: [
                                          Text(
                                            '${_selectedDate.day}/${_selectedDate.month}/${_selectedDate.year}',
                                            style: const TextStyle(color: SprintColors.textPrimary, fontSize: 13),
                                          ),
                                          const Icon(Icons.calendar_today, size: 14, color: SprintColors.textSecondary),
                                        ],
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 12),
                            // Time Slot
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('Select Time Slot', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                                  const SizedBox(height: 6),
                                  DropdownButtonFormField<int>(
                                    initialValue: _selectedHour,
                                    dropdownColor: SprintColors.surface,
                                    style: const TextStyle(color: SprintColors.textPrimary, fontSize: 13),
                                    decoration: _dropdownDecoration(),
                                    items: [
                                      for (int h = DataRepository.openHour; h < DataRepository.closeHour; h++)
                                        DropdownMenuItem(
                                          value: h,
                                          child: Text(_formatHour(h)),
                                        ),
                                    ],
                                    onChanged: (val) {
                                      if (val != null) {
                                        setState(() {
                                          _selectedHour = val;
                                        });
                                        _updatePriceEstimate();
                                      }
                                    },
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: SprintSpacing.lg),

                  // 3. Booking Source Card
                  SprintCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Booking source', style: SprintTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.bold)),
                        const SizedBox(height: 4),
                        const Text('Specify where you received this court booking from', style: TextStyle(fontSize: 11, color: SprintColors.textSecondary)),
                        const SizedBox(height: SprintSpacing.md),
                        Row(
                          children: [
                            Expanded(
                              child: DropdownButtonFormField<String>(
                                initialValue: _selectedSource,
                                dropdownColor: SprintColors.surface,
                                style: const TextStyle(color: SprintColors.textPrimary, fontSize: 13),
                                decoration: _dropdownDecoration(),
                                items: [
                                  for (final src in _bookingSources)
                                    DropdownMenuItem(
                                      value: src,
                                      child: Text(src),
                                    ),
                                ],
                                onChanged: (val) {
                                  if (val != null) {
                                    setState(() {
                                      _selectedSource = val;
                                    });
                                  }
                                },
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: SprintSpacing.lg),

                  // 4. Financial & Payment details card
                  SprintCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Price and payment', style: SprintTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.bold)),
                        const SizedBox(height: SprintSpacing.md),

                        // Booking price
                        const Text('Booking Rate (Rupees)', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: _priceController,
                          keyboardType: TextInputType.number,
                          style: const TextStyle(fontSize: 13, color: SprintColors.textPrimary, fontWeight: FontWeight.bold),
                          decoration: InputDecoration(
                            prefixText: '₹ ',
                            prefixStyle: const TextStyle(color: SprintColors.textSecondary, fontWeight: FontWeight.bold),
                            filled: true,
                            fillColor: SprintColors.surfaceRaised,
                            contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                            border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
                            enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
                            focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.primary)),
                          ),
                        ),
                        const SizedBox(height: 16),

                        // Payment Status Toggle
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('Fully Paid', style: TextStyle(fontSize: 13, color: SprintColors.textPrimary, fontWeight: FontWeight.bold)),
                                Text('Has the payment been collected?', style: TextStyle(fontSize: 11, color: SprintColors.textSecondary)),
                              ],
                            ),
                            Switch(
                              value: _isPaid,
                              activeThumbColor: SprintColors.primary,
                              onChanged: (val) {
                                setState(() {
                                  _isPaid = val;
                                });
                              },
                            ),
                          ],
                        ),
                        if (_isPaid) ...[
                          const SizedBox(height: 12),
                          const Text('Payment Method', style: TextStyle(fontSize: 12, color: SprintColors.textSecondary)),
                          const SizedBox(height: 6),
                          DropdownButtonFormField<String>(
                            initialValue: _selectedMethod,
                            dropdownColor: SprintColors.surface,
                            style: const TextStyle(color: SprintColors.textPrimary, fontSize: 13),
                            decoration: _dropdownDecoration(),
                            items: [
                              for (final m in _paymentMethods)
                                DropdownMenuItem(
                                  value: m,
                                  child: Text(m),
                                ),
                            ],
                            onChanged: (val) {
                              if (val != null) {
                                setState(() {
                                  _selectedMethod = val;
                                });
                              }
                            },
                          ),
                        ],
                      ],
                    ),
                  ),
                  const SizedBox(height: SprintSpacing.lg * 1.5),

                  // Submit Button
                  SizedBox(
                    width: double.infinity,
                    height: 46,
                    child: FilledButton(
                      onPressed: _saveBooking,
                      child: const Text(
                        'Confirm and Add Booking',
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Colors.black),
                      ),
                    ),
                  ),
                  const SizedBox(height: SprintSpacing.lg),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String hint) {
    return InputDecoration(
      filled: true,
      fillColor: SprintColors.surfaceRaised,
      hintText: hint,
      hintStyle: const TextStyle(color: SprintColors.textTertiary, fontSize: 13),
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.primary)),
    );
  }

  InputDecoration _dropdownDecoration() {
    return InputDecoration(
      filled: true,
      fillColor: SprintColors.surfaceRaised,
      isDense: true,
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.border)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: SprintColors.primary)),
    );
  }
}
