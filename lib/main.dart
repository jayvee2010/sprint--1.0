import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'theme/sprint_theme.dart';
import 'app_shell.dart';
import 'data/data_repository.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(
    url: 'https://mpvosrsrnzzqzxfvdzqs.supabase.co',
    publishableKey: 'sb_publishable_lvyGLas_LVI0K4PgalKapg_hdDFC9wS',
  );
  await DataRepository.initialize();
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
