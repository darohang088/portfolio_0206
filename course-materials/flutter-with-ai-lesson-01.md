# Flutter with AI
## Lesson 1 — Set up, understand, and build your first app

**Teacher:** Hang Daro  
**Audience:** Beginners learning Dart and Flutter  
**Class target:** Flutter running in Chrome; mobile device setup comes later.

### Learning outcomes

By the end, students can:

- Explain the difference between Dart, Flutter, and a widget.
- Check their installation and run a Flutter project.
- Change a simple interface and describe what changed.
- Ask AI for an explanation, a small fix, and an exercise.
- Test AI suggestions before accepting them.

### Teacher preparation

Before class, install Flutter and run the sample on the classroom computer. Ask students to download VS Code and Chrome beforehand. Reserve extra time for slow downloads. Have a working project ready to demonstrate if a student’s installation is delayed.

Use the official [Flutter installation guide](https://docs.flutter.dev/install/with-vs-code) for each student's operating system. Avoid making every student install every target platform during this lesson.

### Class schedule

| Activity | Evidence of learning |
| --- | --- |
| Introduction and AI learning rules | Students distinguish Dart from Flutter |
| Installation and environment check | Flutter version and device detected |
| Create and run a project | App opens in Chrome |
| Read and change a small app | Student explains a widget change |
| Debug one deliberate error | Student explains the cause and fix |
| Independent practice | Personal introduction screen |
| Review and exit questions | Student explains their own code |

## 1. Introduce the tools

**Teacher explanation:**

“Dart is the programming language we write. Flutter is the toolkit we use to build the app. A widget describes part of the interface, such as text, spacing, or a screen. AI can help explain these tools, but you must still understand and test the code.”

Ask: “If our app were a sentence, which tool provides the language, and which helps turn it into an interface?”

**Expected answer:** Dart provides the language; Flutter provides the UI toolkit.

### AI learning agreement

1. Ask for small steps and explain your goal.
2. Read a suggested change before applying it.
3. Predict what will happen, then run the app.
4. Explain the result in your own words.
5. Keep passwords, signing keys, and private project information out of prompts.

## 2. Install and verify

Follow the OS-specific instructions in the official guide above. In VS Code, install the Flutter extension, use **Flutter: New Project** to locate or download the SDK, and follow the setup prompts. Restart the terminal after PATH changes.

Run:

```sh
flutter --version
flutter doctor -v
flutter devices
```

**Explain:** The first command identifies the installed version. Doctor reports environment issues. Devices lists available run targets. For this class, focus on Flutter and Chrome; Android or Xcode warnings do not necessarily block a web lesson.

**Checkpoint:** Each student shows the teacher Flutter version output and Chrome in the device list. If Chrome is missing, use the official platform setup instructions before continuing.

**Student AI prompt:**

> I am installing Flutter on [Windows/macOS/Linux] to run in Chrome. Here is my flutter doctor output: [paste relevant output]. Explain the issue that blocks this target and give me one step at a time. Explain what each command does before I run it.

## 3. Create and run the project

In a folder where the student keeps projects:

```sh
flutter create flutter_ai_lesson
cd flutter_ai_lesson
flutter run -d chrome
```

Open the project folder in VS Code using **File → Open Folder**. Find `lib/main.dart`.

**Teacher explanation:** `flutter create` creates the starter project. `cd` changes the terminal's current folder. `flutter run` builds and launches the app on the selected target.

**Checkpoint:** Everyone can show the running starter app and locate `main.dart`.

## 4. Understand and build a small screen

Replace `lib/main.dart` with this example:

```dart
import 'package:flutter/material.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      home: Scaffold(
        appBar: AppBar(
          title: const Text('Flutter with AI'),
        ),
        body: const Center(
          child: Text('Hello, I am learning Flutter!'),
        ),
      ),
    );
  }
}
```

Save and use the editor's reload/restart controls as appropriate. If the running web app does not update, stop and rerun it.

### Explain the code in layers

| Code | Beginner explanation |
| --- | --- |
| `import` | Makes Flutter's Material widgets available |
| `main()` | Starting point of the Dart program |
| `runApp()` | Starts the Flutter interface |
| `MyApp` | Our own widget |
| `StatelessWidget` | A widget without its own mutable state |
| `build()` | Describes the interface for this widget |
| `MaterialApp` | Provides app-level Material configuration |
| `Scaffold` | Supplies a screen structure |
| `AppBar` | Displays the top application bar |
| `Center` | Centers its child within available space |
| `Text` | Displays a string |
| `const` | Creates a compile-time constant where the arguments allow it |

Do not require beginners to master classes or `BuildContext` today. Explain their immediate purpose and revisit them in later lessons.

**Guided change:** Ask students to replace the greeting with their name. Before running, have them point to the line they expect to change on screen.

**Understand prompt:**

> Explain Center and Text in simple words using this example. Ask me one question to check my understanding before teaching anything else.

**Build prompt:**

> Guide me through changing the greeting in this Flutter screen. Explain each change and wait for me to finish before continuing. Do not rewrite the whole app.

## 5. Debug a deliberate mistake

Change `Text` to `text` in the greeting. Save and read the analyzer message together.

Ask students:

- Which line has the problem?
- What changed since the app last worked?
- What is the smallest change that could restore it?

**Expected fix:** Change `text` back to `Text`. Dart identifiers are case-sensitive; this example uses the Flutter widget named `Text`.

**Debug prompt:**

> Here is my code and the exact error message: [paste both]. Explain the cause and suggest the smallest fix. Help me understand why it works before proposing other changes.

**Teacher note:** Error wording can vary. Use the actual message from the student's editor; avoid replacing the whole file to solve a one-word mistake.

## 6. Student exercise — My introduction screen

**Task:** Starting from the working app:

1. Change the app bar title to “My First Flutter App”.
2. Show your name in the center.
3. Add a second line describing one app you want to build.
4. Make your name larger than the second line.

**Success criteria:** The app runs, both lines are readable, and the student can explain the widgets they added.

**Hint ladder:** First ask students to think about displaying widgets vertically. If needed, introduce `Column`, its `children`, `mainAxisSize: MainAxisSize.min`, `TextStyle`, and `SizedBox`. Explain one addition at a time.

**Practice prompt:**

> Give me a small Flutter exercise using Text, Center, and Column. Let me try first. Give hints one at a time and do not show the solution until I ask.

## 7. Review and assess

In pairs, students explain one change to each other before asking AI to review.

**Review prompt:**

> Review this beginner Flutter code for bugs, readability, and unnecessary complexity. Focus on what matters for this lesson. Explain your suggestions and avoid adding packages or advanced architecture.

| Criterion | Points |
| --- | --- |
| Runs the app successfully | 1 |
| Meets the introduction-screen requirements | 1 |
| Explains Dart versus Flutter | 1 |
| Explains the purpose of two widgets | 1 |
| Describes a bug and its smallest fix | 1 |

**Exit questions:** What starts the app? What does a widget describe? How do you check an AI suggestion? Which part of your code do you still need help understanding?

## 8. Homework and next lesson

Submit a screenshot, `main.dart`, and three short notes: what you changed, what you learned, and one AI suggestion you checked yourself.

**Next lesson:** Dart foundations—variables, types, strings, conditions, and functions—before building interactive Flutter screens.

## Reusable AI tutor prompt

> Act as my Flutter tutor. Teach me Dart and Flutter step by step, starting with installation. Give me one lesson at a time, explain the code simply, and finish each lesson with a small exercise. Help me understand every change before moving forward. Ask about my operating system and experience first. Give hints before solutions, and check my understanding before advancing.

## Teacher answer key — reveal after practice

Replace the example's `body` with:

```dart
body: const Center(
  child: Column(
    mainAxisSize: MainAxisSize.min,
    children: [
      Text('My name is Dara', style: TextStyle(fontSize: 28)),
      SizedBox(height: 12),
      Text('I want to build a shop app.'),
    ],
  ),
),
```

Also change the `AppBar` title to `const Text('My First Flutter App')`. Accept equivalent readable solutions. Ask students why `Column` is needed and what `SizedBox` changes.

## Official references

Installation steps checked on 29 October 2026. Classroom timing, prompts, exercises, and assessment are original teaching material.

- [Install Flutter with VS Code](https://docs.flutter.dev/install/with-vs-code)
- [Flutter setup and first run](https://docs.flutter.dev/install/quick)
