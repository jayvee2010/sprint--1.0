import 'package:flutter/material.dart';
import 'theme/sprint_theme.dart';
import 'app_shell.dart';

void main() {
  runApp(const SprintVenueApp());
}

class SprintVenueApp extends StatelessWidget {
  const SprintVenueApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Sprint Venue',
      debugShowCheckedModeBanner: false,
      theme: SprintTheme.dark,
      home: const AppShell(),
    );
  }
}
