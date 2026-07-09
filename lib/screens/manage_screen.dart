import 'package:flutter/material.dart';
import '../theme/sprint_colors.dart';
import '../theme/sprint_text_styles.dart';
import 'regulars_screen.dart';
import 'checklists_screen.dart';

class ManageScreen extends StatelessWidget {
  const ManageScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: SprintColors.background,
        appBar: AppBar(
          backgroundColor: SprintColors.surface,
          elevation: 0,
          title: Text(
            'Manage operations',
            style: SprintTextStyles.headlineMedium.copyWith(fontSize: 20, color: SprintColors.textPrimary),
          ),
          bottom: const TabBar(
            indicatorColor: SprintColors.primary,
            labelColor: SprintColors.primary,
            unselectedLabelColor: SprintColors.textSecondary,
            tabs: [
              Tab(text: 'Customers & CRM'),
              Tab(text: 'Tasks & Checklists'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            RegularsScreen(),
            ChecklistsScreen(),
          ],
        ),
      ),
    );
  }
}
