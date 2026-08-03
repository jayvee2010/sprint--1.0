import 'package:flutter/material.dart';
import 'theme/sprint_colors.dart';
import 'screens/today_screen.dart';
import 'screens/money_screen.dart';
import 'screens/pricing_screen.dart';
import 'screens/transactions_screen.dart';
import 'screens/manage_screen.dart';
import 'screens/add_booking_screen.dart';
import 'data/data_repository.dart';

class AppShell extends StatefulWidget {
  const AppShell({super.key});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  int _index = 0;

  static const _screens = [
    TodayScreen(),
    PricingScreen(),
    ManageScreen(),
    MoneyScreen(),
    TransactionsScreen(),
  ];

  static const _destinations = [
    (icon: Icons.today_outlined, selectedIcon: Icons.today, label: 'Today'),
    (icon: Icons.tune_outlined, selectedIcon: Icons.tune, label: 'Pricing'),
    (icon: Icons.assignment_outlined, selectedIcon: Icons.assignment, label: 'Manage'),
    (icon: Icons.currency_rupee_outlined, selectedIcon: Icons.currency_rupee, label: 'Money'),
    (icon: Icons.receipt_long_outlined, selectedIcon: Icons.receipt_long, label: 'Transactions'),
  ];

  @override
  void initState() {
    super.initState();
    AppStateNotifier.changeNotifier.addListener(_onStateChange);
  }

  @override
  void dispose() {
    AppStateNotifier.changeNotifier.removeListener(_onStateChange);
    super.dispose();
  }

  void _onStateChange() {
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.of(context).size.width >= 900;

    final fab = FloatingActionButton(
      backgroundColor: SprintColors.primary,
      foregroundColor: Colors.black,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      onPressed: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => const AddBookingScreen()),
        );
      },
      child: const Icon(Icons.add, size: 24),
    );

    if (wide) {
      return Scaffold(
        floatingActionButton: fab,
        body: Row(
          children: [
            NavigationRail(
              selectedIndex: _index,
              onDestinationSelected: (i) => setState(() => _index = i),
              backgroundColor: SprintColors.surface,
              labelType: NavigationRailLabelType.all,
              leading: Padding(
                padding: const EdgeInsets.symmetric(vertical: 20),
                child: Column(
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(color: SprintColors.primary, borderRadius: BorderRadius.circular(10)),
                      child: const Icon(Icons.bolt, color: Colors.black),
                    ),
                  ],
                ),
              ),
              destinations: [
                for (final d in _destinations)
                  NavigationRailDestination(icon: Icon(d.icon), selectedIcon: Icon(d.selectedIcon), label: Text(d.label)),
              ],
            ),
            const VerticalDivider(width: 1, color: SprintColors.border),
            Expanded(child: _screens[_index]),
          ],
        ),
      );
    }

    return Scaffold(
      floatingActionButton: fab,
      body: _screens[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        backgroundColor: SprintColors.surface,
        indicatorColor: SprintColors.primarySurface,
        destinations: [
          for (final d in _destinations)
            NavigationDestination(icon: Icon(d.icon), selectedIcon: Icon(d.selectedIcon, color: SprintColors.primary), label: d.label),
        ],
      ),
    );
  }
}
